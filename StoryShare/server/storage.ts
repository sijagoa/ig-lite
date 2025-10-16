// Storage layer with DatabaseStorage implementation
import {
  users,
  posts,
  stories,
  comments,
  likes,
  follows,
  storyViews,
  type User,
  type UpsertUser,
  type InsertPost,
  type Post,
  type InsertStory,
  type Story,
  type InsertComment,
  type Comment,
  type InsertLike,
  type Like,
  type InsertFollow,
  type Follow,
  type InsertStoryView,
  type StoryView,
  type PostWithUser,
  type StoryWithUser,
  type UserWithStats,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, lt, gte } from "drizzle-orm";

export interface IStorage {
  // User operations (Required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserWithStats(userId: string, currentUserId: string): Promise<UserWithStats | undefined>;
  
  // Post operations
  createPost(post: InsertPost): Promise<Post>;
  getPost(postId: string): Promise<Post | undefined>;
  getPostWithUser(postId: string, currentUserId: string): Promise<PostWithUser | undefined>;
  getUserPosts(userId: string): Promise<Post[]>;
  getFeedPosts(userId: string, limit: number, offset: number): Promise<PostWithUser[]>;
  getExplorePosts(limit: number, offset: number): Promise<PostWithUser[]>;
  deletePost(postId: string, userId: string): Promise<boolean>;
  
  // Story operations
  createStory(story: InsertStory): Promise<Story>;
  getActiveStories(userId: string): Promise<StoryWithUser[]>;
  getUserStories(userId: string): Promise<Story[]>;
  deleteExpiredStories(): Promise<void>;
  
  // Comment operations
  createComment(comment: InsertComment): Promise<Comment>;
  getPostComments(postId: string): Promise<(Comment & { user: User })[]>;
  
  // Like operations
  likePost(like: InsertLike): Promise<Like>;
  unlikePost(postId: string, userId: string): Promise<boolean>;
  getPostLikers(postId: string, currentUserId: string): Promise<(User & { isFollowedByCurrentUser: boolean })[]>;
  
  // Follow operations
  followUser(follow: InsertFollow): Promise<Follow>;
  unfollowUser(followerId: string, followingId: string): Promise<boolean>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  
  // Story view operations
  addStoryView(view: InsertStoryView): Promise<StoryView>;
  getStoryViewers(storyId: string): Promise<User[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserWithStats(userId: string, currentUserId: string): Promise<UserWithStats | undefined> {
    const user = await this.getUser(userId);
    if (!user) return undefined;

    const [postsCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(posts)
      .where(eq(posts.userId, userId));

    const [followersCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(follows)
      .where(eq(follows.followingId, userId));

    const [followingCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(follows)
      .where(eq(follows.followerId, userId));

    const isFollowing = await this.isFollowing(currentUserId, userId);

    return {
      ...user,
      postsCount: postsCount.count,
      followersCount: followersCount.count,
      followingCount: followingCount.count,
      isFollowedByCurrentUser: isFollowing,
    };
  }

  // Post operations
  async createPost(post: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts).values(post).returning();
    return newPost;
  }

  async getPost(postId: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, postId));
    return post;
  }

  async getPostWithUser(postId: string, currentUserId: string): Promise<PostWithUser | undefined> {
    const [post] = await db
      .select()
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(eq(posts.id, postId));

    if (!post) return undefined;

    const [likesCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(likes)
      .where(eq(likes.postId, postId));

    const [commentsCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(comments)
      .where(eq(comments.postId, postId));

    const [isLiked] = await db
      .select()
      .from(likes)
      .where(and(eq(likes.postId, postId), eq(likes.userId, currentUserId)));

    return {
      ...post.posts,
      user: post.users,
      likesCount: likesCount.count,
      commentsCount: commentsCount.count,
      isLikedByCurrentUser: !!isLiked,
    };
  }

  async getUserPosts(userId: string): Promise<Post[]> {
    return db
      .select()
      .from(posts)
      .where(eq(posts.userId, userId))
      .orderBy(desc(posts.createdAt));
  }

  async getFeedPosts(userId: string, limit: number, offset: number): Promise<PostWithUser[]> {
    const followingUsers = await db
      .select({ userId: follows.followingId })
      .from(follows)
      .where(eq(follows.followerId, userId));

    const followingIds = followingUsers.map(f => f.userId);
    followingIds.push(userId); // Include own posts

    const feedPosts = await db
      .select()
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .where(sql`${posts.userId} IN ${followingIds}`)
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);

    const postsWithData = await Promise.all(
      feedPosts.map(async ({ posts: post, users: user }) => {
        const [likesCount] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(likes)
          .where(eq(likes.postId, post.id));

        const [commentsCount] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(comments)
          .where(eq(comments.postId, post.id));

        const [isLiked] = await db
          .select()
          .from(likes)
          .where(and(eq(likes.postId, post.id), eq(likes.userId, userId)));

        return {
          ...post,
          user,
          likesCount: likesCount.count,
          commentsCount: commentsCount.count,
          isLikedByCurrentUser: !!isLiked,
        };
      })
    );

    return postsWithData;
  }

  async getExplorePosts(limit: number, offset: number): Promise<PostWithUser[]> {
    const explorePosts = await db
      .select()
      .from(posts)
      .innerJoin(users, eq(posts.userId, users.id))
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);

    return explorePosts.map(({ posts: post, users: user }) => ({
      ...post,
      user,
      likesCount: 0,
      commentsCount: 0,
      isLikedByCurrentUser: false,
    }));
  }

  async deletePost(postId: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(posts)
      .where(and(eq(posts.id, postId), eq(posts.userId, userId)))
      .returning();
    return result.length > 0;
  }

  // Story operations
  async createStory(story: InsertStory): Promise<Story> {
    const [newStory] = await db.insert(stories).values(story).returning();
    return newStory;
  }

  async getActiveStories(userId: string): Promise<StoryWithUser[]> {
    const now = new Date();
    const activeStories = await db
      .select()
      .from(stories)
      .innerJoin(users, eq(stories.userId, users.id))
      .where(gte(stories.expiresAt, now))
      .orderBy(desc(stories.createdAt));

    const storiesWithData = await Promise.all(
      activeStories.map(async ({ stories: story, users: user }) => {
        const [viewsCount] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(storyViews)
          .where(eq(storyViews.storyId, story.id));

        const [isViewed] = await db
          .select()
          .from(storyViews)
          .where(and(eq(storyViews.storyId, story.id), eq(storyViews.userId, userId)));

        return {
          ...story,
          user,
          viewsCount: viewsCount.count,
          isViewedByCurrentUser: !!isViewed,
        };
      })
    );

    return storiesWithData;
  }

  async getUserStories(userId: string): Promise<Story[]> {
    return db
      .select()
      .from(stories)
      .where(eq(stories.userId, userId))
      .orderBy(desc(stories.createdAt));
  }

  async deleteExpiredStories(): Promise<void> {
    const now = new Date();
    await db.delete(stories).where(lt(stories.expiresAt, now));
  }

  // Comment operations
  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }

  async getPostComments(postId: string): Promise<(Comment & { user: User })[]> {
    const postComments = await db
      .select()
      .from(comments)
      .innerJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.postId, postId))
      .orderBy(desc(comments.createdAt));

    return postComments.map(({ comments: comment, users: user }) => ({
      ...comment,
      user,
    }));
  }

  // Like operations
  async likePost(like: InsertLike): Promise<Like> {
    const [newLike] = await db.insert(likes).values(like).returning();
    return newLike;
  }

  async unlikePost(postId: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(likes)
      .where(and(eq(likes.postId, postId), eq(likes.userId, userId)))
      .returning();
    return result.length > 0;
  }

  async getPostLikers(postId: string, currentUserId: string): Promise<(User & { isFollowedByCurrentUser: boolean })[]> {
    const likers = await db
      .select()
      .from(likes)
      .innerJoin(users, eq(likes.userId, users.id))
      .where(eq(likes.postId, postId));

    const likersWithFollowStatus = await Promise.all(
      likers.map(async ({ users: user }) => {
        const isFollowing = await this.isFollowing(currentUserId, user.id);
        return {
          ...user,
          isFollowedByCurrentUser: isFollowing,
        };
      })
    );

    return likersWithFollowStatus;
  }

  // Follow operations
  async followUser(follow: InsertFollow): Promise<Follow> {
    const [newFollow] = await db.insert(follows).values(follow).returning();
    return newFollow;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<boolean> {
    const result = await db
      .delete(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)))
      .returning();
    return result.length > 0;
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [follow] = await db
      .select()
      .from(follows)
      .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
    return !!follow;
  }

  // Story view operations
  async addStoryView(view: InsertStoryView): Promise<StoryView> {
    const [newView] = await db.insert(storyViews).values(view).returning();
    return newView;
  }

  async getStoryViewers(storyId: string): Promise<User[]> {
    const viewers = await db
      .select()
      .from(storyViews)
      .innerJoin(users, eq(storyViews.userId, users.id))
      .where(eq(storyViews.storyId, storyId))
      .orderBy(desc(storyViews.viewedAt));

    return viewers.map(({ users: user }) => user);
  }
}

export const storage = new DatabaseStorage();
