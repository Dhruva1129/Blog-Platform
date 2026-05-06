package com.blog.repository;

import com.blog.model.Post;
import com.blog.model.PostStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface PostRepository extends MongoRepository<Post, String> {
    Optional<Post> findBySlug(String slug);
    Page<Post> findByStatus(PostStatus status, Pageable pageable);
    Page<Post> findByStatusAndTagsContaining(PostStatus status, String tag, Pageable pageable);
    List<Post> findByAuthorId(String authorId);
    List<Post> findByAuthorIdOrderByCreatedAtDesc(String authorId);
    boolean existsBySlug(String slug);
}
