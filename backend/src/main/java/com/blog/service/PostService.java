package com.blog.service;

import com.blog.dto.*;
import com.blog.exception.ResourceNotFoundException;
import com.blog.exception.UnauthorizedException;
import com.blog.model.Post;
import com.blog.model.PostStatus;
import com.blog.model.User;
import com.blog.repository.CommentRepository;
import com.blog.repository.PostRepository;
import com.blog.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final CommentRepository commentRepository;

    public PostResponse createPost(PostRequest request, String username) {
        User author = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String slug = generateUniqueSlug(request.getTitle());
        PostStatus status = "PUBLISHED".equalsIgnoreCase(request.getStatus())
                ? PostStatus.PUBLISHED : PostStatus.DRAFT;

        Post post = Post.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .slug(slug)
                .status(status)
                .authorId(author.getId())
                .authorUsername(author.getUsername())
                .authorDisplayName(author.getDisplayName())
                .tags(request.getTags() != null ? request.getTags().stream()
                        .map(String::toLowerCase).map(String::trim)
                        .filter(t -> !t.isEmpty()).distinct()
                        .collect(Collectors.toList()) : new ArrayList<>())
                .publishedAt(status == PostStatus.PUBLISHED ? LocalDateTime.now() : null)
                .build();

        post = postRepository.save(post);
        return toPostResponse(post);
    }

    public PostResponse updatePost(String postId, PostRequest request, String username) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));

        User author = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!post.getAuthorId().equals(author.getId())) {
            throw new UnauthorizedException("You can only edit your own posts");
        }

        post.setTitle(request.getTitle());
        post.setContent(request.getContent());
        post.setUpdatedAt(LocalDateTime.now());

        if (request.getTags() != null) {
            post.setTags(request.getTags().stream()
                    .map(String::toLowerCase).map(String::trim)
                    .filter(t -> !t.isEmpty()).distinct()
                    .collect(Collectors.toList()));
        }

        if (request.getStatus() != null) {
            PostStatus newStatus = PostStatus.valueOf(request.getStatus().toUpperCase());
            if (newStatus == PostStatus.PUBLISHED && post.getStatus() == PostStatus.DRAFT) {
                post.setPublishedAt(LocalDateTime.now());
            }
            post.setStatus(newStatus);
        }

        post = postRepository.save(post);
        return toPostResponse(post);
    }

    public void deletePost(String postId, String username) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));

        User author = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!post.getAuthorId().equals(author.getId())) {
            throw new UnauthorizedException("You can only delete your own posts");
        }

        commentRepository.deleteByPostId(postId);
        postRepository.delete(post);
    }

    public PostResponse getPostBySlug(String slug) {
        Post post = postRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        return toPostResponse(post);
    }

    public Page<PostSummaryResponse> getPublishedPosts(String tag, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "publishedAt"));

        Page<Post> posts;
        if (tag != null && !tag.isBlank()) {
            posts = postRepository.findByStatusAndTagsContaining(PostStatus.PUBLISHED, tag.toLowerCase(), pageRequest);
        } else {
            posts = postRepository.findByStatus(PostStatus.PUBLISHED, pageRequest);
        }

        return posts.map(this::toPostSummary);
    }

    public java.util.List<PostSummaryResponse> getMyPosts(String username) {
        User author = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return postRepository.findByAuthorIdOrderByCreatedAtDesc(author.getId())
                .stream().map(this::toPostSummary).collect(Collectors.toList());
    }

    public PostResponse getPostById(String postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        return toPostResponse(post);
    }

    private PostResponse toPostResponse(Post post) {
        PostResponse r = new PostResponse();
        r.setId(post.getId());
        r.setTitle(post.getTitle());
        r.setContent(post.getContent());
        r.setSlug(post.getSlug());
        r.setStatus(post.getStatus().name());
        r.setAuthorId(post.getAuthorId());
        r.setAuthorUsername(post.getAuthorUsername());
        r.setAuthorDisplayName(post.getAuthorDisplayName());
        r.setTags(post.getTags());
        r.setCreatedAt(post.getCreatedAt());
        r.setUpdatedAt(post.getUpdatedAt());
        r.setPublishedAt(post.getPublishedAt());
        r.setCommentCount(commentRepository.countByPostId(post.getId()));
        return r;
    }

    private PostSummaryResponse toPostSummary(Post post) {
        PostSummaryResponse r = new PostSummaryResponse();
        r.setId(post.getId());
        r.setTitle(post.getTitle());
        r.setSlug(post.getSlug());
        r.setStatus(post.getStatus().name());
        r.setAuthorId(post.getAuthorId());
        r.setAuthorUsername(post.getAuthorUsername());
        r.setAuthorDisplayName(post.getAuthorDisplayName());
        r.setTags(post.getTags());
        r.setCreatedAt(post.getCreatedAt());
        r.setPublishedAt(post.getPublishedAt());
        r.setCommentCount(commentRepository.countByPostId(post.getId()));

        // Generate excerpt by stripping HTML and taking first 200 chars
        String text = post.getContent() != null
                ? post.getContent().replaceAll("<[^>]*>", "").replaceAll("&nbsp;", " ") : "";
        r.setExcerpt(text.length() > 200 ? text.substring(0, 200) + "..." : text);
        return r;
    }

    private String generateUniqueSlug(String title) {
        String base = title.toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .replaceAll("^-|-$", "");

        String slug = base;
        int counter = 1;
        while (postRepository.existsBySlug(slug)) {
            slug = base + "-" + counter++;
        }
        return slug;
    }
}
