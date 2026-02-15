package com.library.management.service;

import com.library.management.model.Book;
import com.library.management.model.Member;
import com.library.management.model.Transaction;
import com.library.management.repository.BookRepository;
import com.library.management.repository.MemberRepository;
import com.library.management.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class TransactionService {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private MemberRepository memberRepository;

    @Transactional
    public Transaction borrowBook(Long bookId, Long memberId) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Book not found"));

        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("Member not found"));

        if (!member.getActive()) {
            throw new RuntimeException("Member is not active");
        }

        if (book.getAvailableCopies() <= 0) {
            throw new RuntimeException("Book is not available");
        }

        // Decrement available copies
        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        Transaction transaction = new Transaction();
        transaction.setBook(book);
        transaction.setMember(member);
        transaction.setBorrowDate(LocalDate.now());
        transaction.setDueDate(LocalDate.now().plusWeeks(2));
        transaction.setStatus("BORROWED");

        return transactionRepository.save(transaction);
    }

    @Transactional
    public Transaction returnBook(Long transactionId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        if ("RETURNED".equals(transaction.getStatus())) {
            throw new RuntimeException("Book already returned");
        }

        transaction.setReturnDate(LocalDate.now());
        transaction.setStatus("RETURNED");

        // Increment available copies
        Book book = transaction.getBook();
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        return transactionRepository.save(transaction);
    }

    public List<Transaction> getMemberHistory(Long memberId) {
        return transactionRepository.findByMemberId(memberId);
    }

    public List<Transaction> getActiveTransactions() {
        return transactionRepository.findByStatus("BORROWED");
    }
}
