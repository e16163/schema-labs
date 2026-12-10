package com.schemalabs;

import java.security.SecureRandom;
import java.text.Normalizer;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/** UC-01 (intake and userName, open to everyone) and UC-02 (the admin queue and update) on schemaLabsCustomers. */
@RestController
public class CustomerController {

    /** The statuses in Ba's state transition summary, in order. */
    static final List<String> STATUSES = List.of("Pending", "In Review", "Qualified", "Approved - 2-Week Build", "Declined");

    private static final SecureRandom RANDOM = new SecureRandom();
    private final JdbcTemplate jdbc;
    private final RequestMailer mailer;

    public CustomerController(JdbcTemplate jdbc, RequestMailer mailer) {
        this.jdbc = jdbc;
        this.mailer = mailer;
    }

    /** UC-01 steps 4-5: validates, generates a unique userName, saves the record as Pending, emails a copy, and returns the
     *  userName and the address the copy went to (if any). */
    @PostMapping("/api/intake")
    public ResponseEntity<Map<String, Object>> intake(@RequestBody Map<String, String> body) {
        String name = trim(body.get("name")), website = trim(body.get("company_website")),
                requirements = trim(body.get("requirements")), contact = trim(body.get("contactInfo"));
        Map<String, String> errors = new LinkedHashMap<>();
        required(errors, "name", name, 150, "Enter your name.");
        required(errors, "company_website", website, 255, "Enter your company web site.");
        required(errors, "requirements", requirements, 10_000, "Enter a summary of your requirements.");
        required(errors, "contactInfo", contact, 255, "Enter your email or cell number.");
        if (!errors.containsKey("company_website") && !website.matches("(?i)(https?://)?[^\\s/.]+(\\.[^\\s/.]+)+(/\\S*)?")) {
            errors.put("company_website", "Enter a web site like example.com.");
        }
        if (!errors.containsKey("contactInfo") && !contact.matches(".*[^\\s@]+@[^\\s@]+\\.[^\\s@]+.*")
                && contact.replaceAll("\\D", "").length() < 10) {
            errors.put("contactInfo", "Enter an email address or a cell number with area code.");
        }
        if (!errors.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", errors.values().iterator().next(), "errors", errors));
        }
        String base = handle(name);
        for (int attempt = 0; attempt < 20; attempt++) {
            String userName = base + "-" + (1000 + RANDOM.nextInt(9000));
            try {
                jdbc.update("INSERT INTO schemaLabsCustomers (userName, name, company_website, requirements, contactInfo, status) "
                        + "VALUES (?, ?, ?, ?, ?, 'Pending')", userName, name, website, requirements, contact);
                Map<String, Object> result = new LinkedHashMap<>();
                result.put("userName", userName);
                mailer.send(userName, name, website, requirements, contact).ifPresent(to -> result.put("emailedTo", to));
                return ResponseEntity.status(HttpStatus.CREATED).body(result);
            } catch (DuplicateKeyException collision) {
                // UC-01 alternate flow: the userName is taken, so try a new suffix
            }
        }
        throw new IllegalStateException("No free userName for " + base);
    }

    /** UC-02 step 1: the customer queue, newest first. */
    @GetMapping("/api/admin/customers")
    public List<Map<String, Object>> customers() {
        return jdbc.queryForList("SELECT customer_id, userName, name, company_website, requirements, contactInfo, app_category, "
                + "detailed_requirements, notes, status, createddatetimestamp, updated_date_timestamp FROM schemaLabsCustomers "
                + "ORDER BY createddatetimestamp DESC, customer_id DESC");
    }

    /** UC-02 steps 3-4: saves the admin-only fields and status, and refreshes updated_date_timestamp. */
    @PutMapping("/api/admin/customers/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable long id, @RequestBody Map<String, String> body) {
        String category = blankToNull(body.get("app_category")), status = trim(body.get("status"));
        Map<String, String> errors = new LinkedHashMap<>();
        if (category != null && category.length() > 100) {
            errors.put("app_category", "Keep the app category to 100 characters.");
        }
        if (!STATUSES.contains(status)) {
            errors.put("status", "Choose a status.");
        }
        if (!errors.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", errors.values().iterator().next(), "errors", errors));
        }
        int rows = jdbc.update("UPDATE schemaLabsCustomers SET app_category = ?, detailed_requirements = ?, notes = ?, status = ?, "
                + "updated_date_timestamp = CURRENT_TIMESTAMP WHERE customer_id = ?",
                category, blankToNull(body.get("detailed_requirements")), blankToNull(body.get("notes")), status, id);
        if (rows == 0) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "No such customer."));
        }
        return ResponseEntity.ok(jdbc.queryForMap("SELECT customer_id, userName, name, company_website, requirements, contactInfo, "
                + "app_category, detailed_requirements, notes, status, createddatetimestamp, updated_date_timestamp "
                + "FROM schemaLabsCustomers WHERE customer_id = ?", id));
    }

    /** The userName's base: the name's letters and digits, accents removed, lowercase ("Trần Bảo" becomes "tranbao"). */
    static String handle(String name) {
        String plain = Normalizer.normalize(name.replace('đ', 'd').replace('Đ', 'D'), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "").toLowerCase().replaceAll("[^a-z0-9]", "");
        if (plain.isEmpty()) {
            return "customer";
        }
        return plain.length() > 20 ? plain.substring(0, 20) : plain;
    }

    private static void required(Map<String, String> errors, String field, String value, int max, String message) {
        if (value.isEmpty()) {
            errors.put(field, message);
        } else if (value.length() > max) {
            errors.put(field, "Keep this to " + max + " characters.");
        }
    }

    private static String trim(String s) {
        return s == null ? "" : s.trim();
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
