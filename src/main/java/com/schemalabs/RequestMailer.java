package com.schemalabs;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

/**
 * Emails a new request: a copy to the customer (when their contact info holds an email address) and a separate notice
 * to the team. Two messages, so the customer never sees the team's addresses. A mail failure is logged and never fails
 * the request, which is already saved.
 */
@Component
public class RequestMailer {

    private static final Logger log = LoggerFactory.getLogger(RequestMailer.class);
    private static final Pattern EMAIL = Pattern.compile("[^\\s@,;<>]+@[^\\s@,;<>]+\\.[^\\s@,;<>]+");

    private final ObjectProvider<JavaMailSender> sender;
    private final String from;
    private final List<String> team;

    public RequestMailer(ObjectProvider<JavaMailSender> sender, @Value("${app.mail-from}") String from,
            @Value("${app.notify-emails}") String notifyEmails) {
        this.sender = sender;
        this.from = from;
        this.team = Arrays.stream(notifyEmails.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }

    /** Sends both emails and returns the customer's address if their copy went out. */
    public Optional<String> send(String userName, String name, String website, String requirements, String contact) {
        JavaMailSender mail = sender.getIfAvailable();
        if (mail == null) {
            log.info("Request {} saved; no SPRING_MAIL_HOST, so no email sent", userName);
            return Optional.empty();
        }
        String details = "User name: " + userName + "\nName: " + name + "\nCompany web site: " + website
                + "\nContact info: " + contact + "\n\nRequirements:\n" + requirements + "\n";
        Optional<String> customer = emailIn(contact);
        boolean customerSent = customer.isPresent() && send(mail, List.of(customer.get()), "We got your Schema Labs request",
                "Hi " + name + ",\n\nThanks for your request. We will review it and give you a call within 24 hours.\n\n"
                        + details + "\nSchema Labs\n");
        if (!team.isEmpty()) {
            send(mail, team, "New Schema Labs request: " + name, details);
        }
        return customerSent ? customer : Optional.empty();
    }

    /** The first email address in the contact info, which may also hold a phone number. */
    static Optional<String> emailIn(String contact) {
        Matcher m = EMAIL.matcher(contact);
        return m.find() ? Optional.of(m.group()) : Optional.empty();
    }

    private boolean send(JavaMailSender mail, List<String> to, String subject, String text) {
        SimpleMailMessage message = new SimpleMailMessage();
        if (!from.isBlank()) {
            message.setFrom(from);
        }
        message.setTo(to.toArray(String[]::new));
        message.setSubject(subject);
        message.setText(text);
        try {
            mail.send(message);
            return true;
        } catch (MailException e) {
            log.warn("Could not email {} recipient(s) about a request: {}", to.size(), e.getMessage());
            return false;
        }
    }
}
