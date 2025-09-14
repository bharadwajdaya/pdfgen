package com.barry.demopdfgen.controller;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.encryption.AccessPermission;
import org.apache.pdfbox.pdmodel.encryption.InvalidPasswordException;
import org.apache.pdfbox.pdmodel.encryption.StandardProtectionPolicy;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;

@RestController
@RequestMapping("/api")
public class PDFController {

    @PostMapping("/encrypt")
    public ResponseEntity<byte[]> uploadFile(@RequestParam("file") MultipartFile file,
                                             @RequestParam("password") String password) {
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(null);
        }

        PDDocument d=null;

        String contentType = file.getContentType();
        if (contentType != null && !contentType.equalsIgnoreCase("application/pdf")) {
            return ResponseEntity.badRequest().body(null);
        }


        try (PDDocument document = PDDocument.load(file.getInputStream()); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            if(document.isEncrypted())
            {
                return ResponseEntity.badRequest()
                        .body("{\"error\" : \"Pdf is already encrypted\"}".getBytes());
            }

            AccessPermission ap = new AccessPermission();

            StandardProtectionPolicy spp = new StandardProtectionPolicy(password, password, ap);
            spp.setEncryptionKeyLength(128);
            spp.setPermissions(ap);

            document.protect(spp);
            document.save(baos);

            byte[] encryptedBytes = baos.toByteArray();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentLength(encryptedBytes.length);
            headers.set(HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=\"encrypted_" + file.getOriginalFilename() + "\"");
            headers.add("Access-Control-Expose-Headers", "Content-Disposition");
            System.out.println(headers);
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(encryptedBytes);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(null);
        }
    }


    @PostMapping("/decrypt")
    public ResponseEntity<byte[]> decryptFile(@RequestParam("file") MultipartFile file,
                                              @RequestParam("password") String password) {
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(null);
        }

        String contentType = file.getContentType();
        if (contentType != null && !contentType.equalsIgnoreCase("application/pdf")) {
            return ResponseEntity.badRequest().body(null);
        }

        try (PDDocument document = PDDocument.load(file.getInputStream(), password);
             ByteArrayOutputStream baos = new ByteArrayOutputStream()) {

            if (!document.isEncrypted()) {
                return ResponseEntity.badRequest()
                        .body("{\"error\":\"Pdf is not encrypted\"}".getBytes());
            }

            document.setAllSecurityToBeRemoved(true);
            document.save(baos);

            byte[] decryptedBytes = baos.toByteArray();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentLength(decryptedBytes.length);
            headers.set(HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=\"decrypted_" + file.getOriginalFilename() + "\"");
            headers.add("Access-Control-Expose-Headers", "Content-Disposition");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(decryptedBytes);

        } catch (InvalidPasswordException ipe) {
            return ResponseEntity.status(401)
                    .body("{\"error\":\"Invalid password\"}".getBytes());
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(null);
        }
    }
}
