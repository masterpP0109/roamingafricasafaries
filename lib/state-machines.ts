import {
  BookingStatus,
  PaymentRequestStatus,
  PaymentStatus,
} from "@prisma/client";

export const ALLOWED_BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  DRAFT: [
    BookingStatus.ENQUIRY_RECEIVED,
    BookingStatus.QUOTE_PREPARED,
    BookingStatus.RESERVATION_HELD,
    BookingStatus.CANCELLED,
    BookingStatus.EXPIRED,
  ],
  ENQUIRY_RECEIVED: [
    BookingStatus.UNDER_REVIEW,
    BookingStatus.AVAILABILITY_PENDING,
    BookingStatus.QUOTE_PREPARED,
    BookingStatus.CANCELLED,
    BookingStatus.EXPIRED,
  ],
  UNDER_REVIEW: [
    BookingStatus.AVAILABILITY_PENDING,
    BookingStatus.QUOTE_PREPARED,
    BookingStatus.CANCELLED,
    BookingStatus.EXPIRED,
  ],
  AVAILABILITY_PENDING: [
    BookingStatus.QUOTE_PREPARED,
    BookingStatus.RESERVATION_HELD,
    BookingStatus.CONFIRMED,
    BookingStatus.CANCELLED,
    BookingStatus.EXPIRED,
  ],
  QUOTE_PREPARED: [
    BookingStatus.QUOTE_SENT,
    BookingStatus.QUOTE_ACCEPTED,
    BookingStatus.CANCELLED,
    BookingStatus.EXPIRED,
  ],
  QUOTE_SENT: [
    BookingStatus.QUOTE_PREPARED,
    BookingStatus.QUOTE_ACCEPTED,
    BookingStatus.CANCELLED,
    BookingStatus.EXPIRED,
  ],
  QUOTE_ACCEPTED: [
    BookingStatus.RESERVATION_HELD,
    BookingStatus.CONFIRMED,
    BookingStatus.CANCELLED,
    BookingStatus.EXPIRED,
  ],
  RESERVATION_HELD: [
    BookingStatus.CONFIRMED,
    BookingStatus.CANCELLED,
    BookingStatus.EXPIRED,
  ],
  CONFIRMED: [
    BookingStatus.COMPLETED,
    BookingStatus.CANCELLED,
  ],
  COMPLETED: [],
  CANCELLED: [],
  EXPIRED: [],
};

export const ALLOWED_PAYMENT_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  NOT_REQUESTED: [PaymentStatus.AWAITING_PAYMENT, PaymentStatus.PROCESSING],
  AWAITING_PAYMENT: [
    PaymentStatus.PROCESSING,
    PaymentStatus.DEPOSIT_RECEIVED,
    PaymentStatus.PARTIALLY_PAID,
    PaymentStatus.FULLY_PAID,
    PaymentStatus.FAILED,
    PaymentStatus.EXPIRED,
  ],
  PROCESSING: [
    PaymentStatus.AWAITING_PAYMENT,
    PaymentStatus.DEPOSIT_RECEIVED,
    PaymentStatus.PARTIALLY_PAID,
    PaymentStatus.FULLY_PAID,
    PaymentStatus.FAILED,
    PaymentStatus.EXPIRED,
  ],
  DEPOSIT_RECEIVED: [
    PaymentStatus.PROCESSING,
    PaymentStatus.PARTIALLY_PAID,
    PaymentStatus.FULLY_PAID,
    PaymentStatus.REFUND_PENDING,
    PaymentStatus.PARTIALLY_REFUNDED,
    PaymentStatus.REFUNDED,
    PaymentStatus.DISPUTED,
  ],
  PARTIALLY_PAID: [
    PaymentStatus.PROCESSING,
    PaymentStatus.FULLY_PAID,
    PaymentStatus.REFUND_PENDING,
    PaymentStatus.PARTIALLY_REFUNDED,
    PaymentStatus.REFUNDED,
    PaymentStatus.DISPUTED,
  ],
  FULLY_PAID: [
    PaymentStatus.REFUND_PENDING,
    PaymentStatus.PARTIALLY_REFUNDED,
    PaymentStatus.REFUNDED,
    PaymentStatus.DISPUTED,
  ],
  FAILED: [
    PaymentStatus.AWAITING_PAYMENT,
    PaymentStatus.PROCESSING,
    PaymentStatus.EXPIRED,
  ],
  EXPIRED: [PaymentStatus.AWAITING_PAYMENT, PaymentStatus.PROCESSING],
  REFUND_PENDING: [
    PaymentStatus.PARTIALLY_REFUNDED,
    PaymentStatus.REFUNDED,
  ],
  PARTIALLY_REFUNDED: [
    PaymentStatus.REFUND_PENDING,
    PaymentStatus.REFUNDED,
  ],
  REFUNDED: [],
  DISPUTED: [
    PaymentStatus.FULLY_PAID,
    PaymentStatus.PARTIALLY_REFUNDED,
    PaymentStatus.REFUNDED,
  ],
};

export class StateTransitionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StateTransitionError";
  }
}

export function assertValidBookingTransition(from: BookingStatus, to: BookingStatus): void {
  if (from === to) return;
  const allowed = ALLOWED_BOOKING_TRANSITIONS[from] ?? [];
  if (!allowed.includes(to)) {
    throw new StateTransitionError(
      `Invalid booking state transition from ${from} to ${to}`
    );
  }
}

export function assertValidPaymentTransition(from: PaymentStatus, to: PaymentStatus): void {
  if (from === to) return;
  const allowed = ALLOWED_PAYMENT_TRANSITIONS[from] ?? [];
  if (!allowed.includes(to)) {
    throw new StateTransitionError(
      `Invalid payment state transition from ${from} to ${to}`
    );
  }
}

export const ALLOWED_PAYMENT_REQUEST_TRANSITIONS: Record<
  PaymentRequestStatus,
  PaymentRequestStatus[]
> = {
  DRAFT: [
    PaymentRequestStatus.PENDING,
    PaymentRequestStatus.AWAITING_PAYMENT,
    PaymentRequestStatus.CANCELLED,
    PaymentRequestStatus.EXPIRED,
  ],
  PENDING: [
    PaymentRequestStatus.AWAITING_PAYMENT,
    PaymentRequestStatus.PROCESSING,
    PaymentRequestStatus.PARTIALLY_PAID,
    PaymentRequestStatus.PAID,
    PaymentRequestStatus.FAILED,
    PaymentRequestStatus.EXPIRED,
    PaymentRequestStatus.CANCELLED,
  ],
  AWAITING_PAYMENT: [
    PaymentRequestStatus.PROCESSING,
    PaymentRequestStatus.PARTIALLY_PAID,
    PaymentRequestStatus.PAID,
    PaymentRequestStatus.FAILED,
    PaymentRequestStatus.EXPIRED,
    PaymentRequestStatus.CANCELLED,
  ],
  PROCESSING: [
    PaymentRequestStatus.AWAITING_PAYMENT,
    PaymentRequestStatus.PARTIALLY_PAID,
    PaymentRequestStatus.PAID,
    PaymentRequestStatus.FAILED,
    PaymentRequestStatus.EXPIRED,
    PaymentRequestStatus.CANCELLED,
  ],
  PARTIALLY_PAID: [
    PaymentRequestStatus.AWAITING_PAYMENT,
    PaymentRequestStatus.PROCESSING,
    PaymentRequestStatus.PAID,
    PaymentRequestStatus.PARTIALLY_REFUNDED,
    PaymentRequestStatus.REFUNDED,
  ],
  PAID: [
    PaymentRequestStatus.PARTIALLY_REFUNDED,
    PaymentRequestStatus.REFUNDED,
  ],
  FAILED: [
    PaymentRequestStatus.AWAITING_PAYMENT,
    PaymentRequestStatus.PROCESSING,
    PaymentRequestStatus.EXPIRED,
    PaymentRequestStatus.CANCELLED,
  ],
  EXPIRED: [PaymentRequestStatus.CANCELLED],
  CANCELLED: [],
  PARTIALLY_REFUNDED: [PaymentRequestStatus.REFUNDED],
  REFUNDED: [],
};

export function assertValidPaymentRequestTransition(
  from: PaymentRequestStatus,
  to: PaymentRequestStatus
): void {
  if (from === to) return;
  const allowed = ALLOWED_PAYMENT_REQUEST_TRANSITIONS[from] ?? [];
  if (!allowed.includes(to)) {
    throw new StateTransitionError(
      `Invalid payment request state transition from ${from} to ${to}`
    );
  }
}
