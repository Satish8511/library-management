package com.library.management.controller;

import com.library.management.model.Transaction;
import com.library.management.service.TransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "*")
public class TransactionController {

    @Autowired
    private TransactionService transactionService;

    @PostMapping("/borrow")
    public ResponseEntity<?> borrowBook(@RequestBody Map<String, Long> request) {
        try {
            Long bookId = request.get("bookId");
            Long memberId = request.get("memberId");
            Transaction transaction = transactionService.borrowBook(bookId, memberId);
            return ResponseEntity.ok(transaction);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/return/{id}")
    public ResponseEntity<?> returnBook(@PathVariable Long id) {
        try {
            Transaction transaction = transactionService.returnBook(id);
            return ResponseEntity.ok(transaction);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/member/{memberId}")
    public List<Transaction> getMemberHistory(@PathVariable Long memberId) {
        return transactionService.getMemberHistory(memberId);
    }

    @GetMapping("/active")
    public List<Transaction> getActiveTransactions() {
        return transactionService.getActiveTransactions();
    }
}
