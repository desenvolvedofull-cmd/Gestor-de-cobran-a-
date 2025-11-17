import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createTestNotification,
  getTestNotifications,
  markTestNotificationAsRead,
  createEmailConfig,
  getEmailConfig,
  updateEmailConfig,
  createEmailMessage,
  updateEmailMessageStatus,
  createCustomerSegment,
  getCustomerSegments,
  updateCustomerSegment,
  deleteCustomerSegment,
  addSegmentMember,
  getSegmentMembers,
  removeSegmentMember,
} from "../db";

export const notificationsRouter = router({
  // ============ TEST NOTIFICATIONS ============
  
  getTestNotifications: protectedProcedure.query(async ({ ctx }) => {
    return getTestNotifications(ctx.user.id);
  }),

  markAsRead: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return markTestNotificationAsRead(input.id);
    }),

  // ============ EMAIL CONFIG ============
  
  getEmailConfig: protectedProcedure.query(async ({ ctx }) => {
    const result = await getEmailConfig(ctx.user.id);
    return result[0] || null;
  }),

  createEmailConfig: protectedProcedure
    .input(
      z.object({
        smtpHost: z.string(),
        smtpPort: z.number(),
        smtpUser: z.string(),
        smtpPassword: z.string(),
        fromEmail: z.string().email(),
        fromName: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return createEmailConfig({
        userId: ctx.user.id,
        ...input,
      });
    }),

  updateEmailConfig: protectedProcedure
    .input(
      z.object({
        smtpHost: z.string().optional(),
        smtpPort: z.number().optional(),
        smtpUser: z.string().optional(),
        smtpPassword: z.string().optional(),
        fromEmail: z.string().email().optional(),
        fromName: z.string().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return updateEmailConfig(ctx.user.id, input);
    }),

  // ============ EMAIL MESSAGES ============
  
  sendEmail: protectedProcedure
    .input(
      z.object({
        customerId: z.number().optional(),
        subject: z.string(),
        body: z.string(),
        recipientEmail: z.string().email(),
        messageType: z.enum(["manual", "automated", "template"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return createEmailMessage({
        userId: ctx.user.id,
        ...input,
      });
    }),

  updateEmailStatus: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["pending", "sent", "failed", "bounced"]),
        failureReason: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return updateEmailMessageStatus(input.id, input.status, input.failureReason);
    }),

  // ============ CUSTOMER SEGMENTS ============
  
  getSegments: protectedProcedure.query(async ({ ctx }) => {
    return getCustomerSegments(ctx.user.id);
  }),

  createSegment: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        description: z.string().optional(),
        rules: z.string(), // JSON string
      })
    )
    .mutation(async ({ ctx, input }) => {
      return createCustomerSegment({
        userId: ctx.user.id,
        ...input,
      });
    }),

  updateSegment: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        rules: z.string().optional(),
        customerCount: z.number().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      return updateCustomerSegment(id, data);
    }),

  deleteSegment: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return deleteCustomerSegment(input.id);
    }),

  // ============ SEGMENT MEMBERS ============
  
  getSegmentMembers: protectedProcedure
    .input(z.object({ segmentId: z.number() }))
    .query(async ({ input }) => {
      return getSegmentMembers(input.segmentId);
    }),

  addMember: protectedProcedure
    .input(z.object({ segmentId: z.number(), customerId: z.number() }))
    .mutation(async ({ input }) => {
      return addSegmentMember(input.segmentId, input.customerId);
    }),

  removeMember: protectedProcedure
    .input(z.object({ segmentId: z.number(), customerId: z.number() }))
    .mutation(async ({ input }) => {
      return removeSegmentMember(input.segmentId, input.customerId);
    }),
});
