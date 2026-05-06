package com.blog.controller;

import com.blog.dto.TagResponse;
import com.blog.model.Post;
import com.blog.model.PostStatus;
import com.blog.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/tags")
@RequiredArgsConstructor
public class TagController {

    private final PostRepository postRepository;

    @GetMapping
    public ResponseEntity<List<TagResponse>> getAllTags() {
        // Aggregate tags from all published posts
        List<Post> publishedPosts = postRepository.findByStatus(
                PostStatus.PUBLISHED,
                org.springframework.data.domain.PageRequest.of(0, Integer.MAX_VALUE)
        ).getContent();

        Map<String, Long> tagCounts = new HashMap<>();
        for (Post post : publishedPosts) {
            if (post.getTags() != null) {
                for (String tag : post.getTags()) {
                    tagCounts.merge(tag, 1L, Long::sum);
                }
            }
        }

        List<TagResponse> tags = tagCounts.entrySet().stream()
                .map(e -> new TagResponse(e.getKey(), e.getValue()))
                .sorted(Comparator.comparingLong(TagResponse::getCount).reversed())
                .collect(Collectors.toList());

        return ResponseEntity.ok(tags);
    }
}
