package com.blog.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "comments")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Comment {
    @Id
    private String id;

    private String content;
    private String postId;
    private String authorId;
    private String authorUsername;
    private String authorDisplayName;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
