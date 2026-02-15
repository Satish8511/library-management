package com.library.management.service;

import com.library.management.model.Book;
import com.library.management.repository.BookRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class BookServiceTest {

    @Mock
    private BookRepository bookRepository;

    @InjectMocks
    private BookService bookService;

    @Test
    void saveBook_NewBook_SetsAvailableCopies() {
        Book book = new Book();
        book.setTotalCopies(10);

        when(bookRepository.save(any(Book.class))).thenAnswer(i -> i.getArguments()[0]);

        Book savedBook = bookService.saveBook(book);

        assertEquals(10, savedBook.getAvailableCopies());
        verify(bookRepository).save(book);
    }

    @Test
    void searchBooks_ReturnsCombinedResults() {
        Book b1 = new Book();
        b1.setTitle("Java Programming");
        Book b2 = new Book();
        b2.setAuthor("Java Kathy");

        when(bookRepository.findByTitleContainingIgnoreCase("Java")).thenReturn(
                new java.util.ArrayList<>(Arrays.asList(b1)));
        when(bookRepository.findByAuthorContainingIgnoreCase("Java")).thenReturn(
                new java.util.ArrayList<>(Arrays.asList(b2)));

        List<Book> results = bookService.searchBooks("Java");

        assertEquals(2, results.size());
    }
}
