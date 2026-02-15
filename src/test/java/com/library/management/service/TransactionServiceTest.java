package com.library.management.service;

import com.library.management.model.Book;
import com.library.management.model.Member;
import com.library.management.model.Transaction;
import com.library.management.repository.BookRepository;
import com.library.management.repository.MemberRepository;
import com.library.management.repository.TransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TransactionServiceTest {

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private BookRepository bookRepository;

    @Mock
    private MemberRepository memberRepository;

    @InjectMocks
    private TransactionService transactionService;

    private Book book;
    private Member member;
    private Transaction transaction;

    @BeforeEach
    void setUp() {
        book = new Book();
        book.setId(1L);
        book.setTitle("Test Book");
        book.setAvailableCopies(5);
        book.setTotalCopies(5);

        member = new Member();
        member.setId(1L);
        member.setName("Test Member");
        member.setActive(true);

        transaction = new Transaction();
        transaction.setId(1L);
        transaction.setBook(book);
        transaction.setMember(member);
        transaction.setStatus("BORROWED");
    }

    @Test
    void borrowBook_Successful() {
        when(bookRepository.findById(1L)).thenReturn(Optional.of(book));
        when(memberRepository.findById(1L)).thenReturn(Optional.of(member));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(transaction);

        Transaction result = transactionService.borrowBook(1L, 1L);

        assertNotNull(result);
        assertEquals("BORROWED", result.getStatus());
        assertEquals(4, book.getAvailableCopies()); // 5 - 1
        verify(bookRepository).save(book);
        verify(transactionRepository).save(any(Transaction.class));
    }

    @Test
    void borrowBook_BookNotAvailable() {
        book.setAvailableCopies(0);
        when(bookRepository.findById(1L)).thenReturn(Optional.of(book));
        when(memberRepository.findById(1L)).thenReturn(Optional.of(member));

        Exception exception = assertThrows(RuntimeException.class, () -> {
            transactionService.borrowBook(1L, 1L);
        });

        assertEquals("Book is not available", exception.getMessage());
        verify(transactionRepository, never()).save(any(Transaction.class));
    }

    @Test
    void returnBook_Successful() {
        book.setAvailableCopies(4);
        transaction.setBook(book);
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(transaction));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(transaction);

        Transaction result = transactionService.returnBook(1L);

        assertEquals("RETURNED", result.getStatus());
        assertEquals(5, book.getAvailableCopies()); // 4 + 1
        verify(bookRepository).save(book);
    }
}
