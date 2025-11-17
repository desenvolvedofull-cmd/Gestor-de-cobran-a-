import { z } from "zod";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "../_core/trpc";
import {
  createSystemNotif,
  getSystemNotifsByUserId,
  markSystemNotifAsRead,
  markAllSystemNotifsAsRead,
  deleteSystemNotif,
  getUnreadSystemNotifCount,
  sendNotifToAllUsers,
} from "../db";

export const systemNotificationsRouter = router({
  // Admin: Send notification to specific user
  sendToUser: adminProcedure
    .input(
      z.object({
        userId: z.number(),
        title: z.string().min(1, "Title is required"),
        message: z.string().min(1, "Message is required"),
        type: z.enum(["info", "success", "warning", "error", "update"]).optional(),
        icon: z.string().optional(),
        actionUrl: z.string().optional(),
        actionLabel: z.string().optional(),
        expiresAt: z.date().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        await createSystemNotif({
          userId: input.userId,
          title: input.title,
          message: input.message,
          type: input.type,
          icon: input.icon,
          actionUrl: input.actionUrl,
          actionLabel: input.actionLabel,
          expiresAt: input.expiresAt,
          createdBy: ctx.user?.id,
        });

        return { success: true, message: "Notification sent successfully" };
      } catch (error) {
        console.error("Error sending notification:", error);
        throw new Error("Failed to send notification");
      }
    }),

  // Admin: Send notification to all users
  sendToAll: adminProcedure
    .input(
      z.object({
        title: z.string().min(1, "Title is required"),
        message: z.string().min(1, "Message is required"),
        type: z.enum(["info", "success", "warning", "error", "update"]).optional(),
        icon: z.string().optional(),
        actionUrl: z.string().optional(),
        actionLabel: z.string().optional(),
        expiresAt: z.date().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const count = await sendNotifToAllUsers({
          title: input.title,
          message: input.message,
          type: input.type,
          icon: input.icon,
          actionUrl: input.actionUrl,
          actionLabel: input.actionLabel,
          expiresAt: input.expiresAt,
          createdBy: ctx.user?.id,
        });

        return { success: true, message: `Notification sent to ${count} users` };
      } catch (error) {
        console.error("Error sending notifications:", error);
        throw new Error("Failed to send notifications");
      }
    }),

  // User: Get their notifications
  getMyNotifications: protectedProcedure
    .input(
      z.object({
        includeRead: z.boolean().optional().default(false),
      })
    )
    .query(async ({ input, ctx }) => {
      try {
        const notifications = await getSystemNotifsByUserId(
          ctx.user.id,
          input.includeRead
        );
        return notifications;
      } catch (error) {
        console.error("Error fetching notifications:", error);
        throw new Error("Failed to fetch notifications");
      }
    }),

  // User: Mark notification as read
  markAsRead: protectedProcedure
    .input(z.object({ notificationId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      try {
        await markSystemNotifAsRead(input.notificationId);
        return { success: true };
      } catch (error) {
        console.error("Error marking notification as read:", error);
        throw new Error("Failed to mark notification as read");
      }
    }),

  // User: Mark all notifications as read
  markAllAsRead: protectedProcedure
    .mutation(async ({ ctx }) => {
      try {
        await markAllSystemNotifsAsRead(ctx.user.id);
        return { success: true };
      } catch (error) {
        console.error("Error marking all notifications as read:", error);
        throw new Error("Failed to mark all notifications as read");
      }
    }),

  // User: Delete notification
  delete: protectedProcedure
    .input(z.object({ notificationId: z.number() }))
    .mutation(async ({ input }) => {
      try {
        await deleteSystemNotif(input.notificationId);
        return { success: true };
      } catch (error) {
        console.error("Error deleting notification:", error);
        throw new Error("Failed to delete notification");
      }
    }),

  // User: Get unread count
  getUnreadCount: protectedProcedure
    .query(async ({ ctx }) => {
      try {
        const count = await getUnreadSystemNotifCount(ctx.user.id);
        return { unreadCount: count };
      } catch (error) {
        console.error("Error fetching unread count:", error);
        throw new Error("Failed to fetch unread count");
      }
    }),
});
