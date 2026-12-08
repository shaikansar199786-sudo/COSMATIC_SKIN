
Object.defineProperty(exports, "__esModule", { value: true });

const {
  Decimal,
  objectEnumValues,
  makeStrictEnum,
  Public,
  getRuntime,
  skip
} = require('./runtime/index-browser.js')


const Prisma = {}

exports.Prisma = Prisma
exports.$Enums = {}

/**
 * Prisma Client JS version: 5.22.0
 * Query Engine version: 605197351a3c8bdd595af2d2a9bc3025bca48ea2
 */
Prisma.prismaVersion = {
  client: "5.22.0",
  engine: "605197351a3c8bdd595af2d2a9bc3025bca48ea2"
}

Prisma.PrismaClientKnownRequestError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientKnownRequestError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)};
Prisma.PrismaClientUnknownRequestError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientUnknownRequestError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientRustPanicError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientRustPanicError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientInitializationError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientInitializationError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.PrismaClientValidationError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`PrismaClientValidationError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.NotFoundError = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`NotFoundError is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.Decimal = Decimal

/**
 * Re-export of sql-template-tag
 */
Prisma.sql = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`sqltag is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.empty = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`empty is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.join = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`join is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.raw = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`raw is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.validator = Public.validator

/**
* Extensions
*/
Prisma.getExtensionContext = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`Extensions.getExtensionContext is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}
Prisma.defineExtension = () => {
  const runtimeName = getRuntime().prettyName;
  throw new Error(`Extensions.defineExtension is unable to run in this browser environment, or has been bundled for the browser (running in ${runtimeName}).
In case this error is unexpected for you, please report it in https://pris.ly/prisma-prisma-bug-report`,
)}

/**
 * Shorthand utilities for JSON filtering
 */
Prisma.DbNull = objectEnumValues.instances.DbNull
Prisma.JsonNull = objectEnumValues.instances.JsonNull
Prisma.AnyNull = objectEnumValues.instances.AnyNull

Prisma.NullTypes = {
  DbNull: objectEnumValues.classes.DbNull,
  JsonNull: objectEnumValues.classes.JsonNull,
  AnyNull: objectEnumValues.classes.AnyNull
}



/**
 * Enums
 */

exports.Prisma.TransactionIsolationLevel = makeStrictEnum({
  ReadUncommitted: 'ReadUncommitted',
  ReadCommitted: 'ReadCommitted',
  RepeatableRead: 'RepeatableRead',
  Serializable: 'Serializable'
});

exports.Prisma.UserScalarFieldEnum = {
  id: 'id',
  name: 'name',
  email: 'email',
  phone: 'phone',
  password: 'password',
  gender: 'gender',
  dob: 'dob',
  skinType: 'skinType',
  marketingConsent: 'marketingConsent',
  isBlocked: 'isBlocked',
  walletBalance: 'walletBalance',
  lastLoginAt: 'lastLoginAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.AdminUserScalarFieldEnum = {
  id: 'id',
  name: 'name',
  email: 'email',
  passwordHash: 'passwordHash',
  role: 'role',
  isActive: 'isActive',
  lastLoginAt: 'lastLoginAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.AdminLoginHistoryScalarFieldEnum = {
  id: 'id',
  adminId: 'adminId',
  loggedInAt: 'loggedInAt',
  ip: 'ip',
  userAgent: 'userAgent'
};

exports.Prisma.OtpScalarFieldEnum = {
  id: 'id',
  phone: 'phone',
  codeHash: 'codeHash',
  expiresAt: 'expiresAt',
  attempts: 'attempts',
  createdAt: 'createdAt'
};

exports.Prisma.AddressScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  fullName: 'fullName',
  phone: 'phone',
  street: 'street',
  city: 'city',
  state: 'state',
  postalCode: 'postalCode',
  country: 'country',
  isDefault: 'isDefault',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.CategoryScalarFieldEnum = {
  id: 'id',
  name: 'name',
  slug: 'slug',
  description: 'description',
  image: 'image',
  badge: 'badge',
  link: 'link',
  order: 'order',
  isVisible: 'isVisible',
  parentId: 'parentId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ProductScalarFieldEnum = {
  id: 'id',
  name: 'name',
  slug: 'slug',
  description: 'description',
  brand: 'brand',
  stepLabel: 'stepLabel',
  size: 'size',
  price: 'price',
  mrp: 'mrp',
  sku: 'sku',
  stock: 'stock',
  lowStockThreshold: 'lowStockThreshold',
  transparentPng: 'transparentPng',
  ingredients: 'ingredients',
  howToUse: 'howToUse',
  benefits: 'benefits',
  detailSections: 'detailSections',
  tags: 'tags',
  seoTitle: 'seoTitle',
  seoDescription: 'seoDescription',
  isBundle: 'isBundle',
  isSoftDeleted: 'isSoftDeleted',
  keywords: 'keywords',
  categoryId: 'categoryId',
  isActive: 'isActive',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ProductBundleItemScalarFieldEnum = {
  id: 'id',
  bundleId: 'bundleId',
  childId: 'childId',
  quantity: 'quantity',
  createdAt: 'createdAt'
};

exports.Prisma.ProductVariantScalarFieldEnum = {
  id: 'id',
  productId: 'productId',
  size: 'size',
  color: 'color',
  sku: 'sku',
  price: 'price',
  mrp: 'mrp',
  stock: 'stock',
  lowStockThreshold: 'lowStockThreshold',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ProductImageScalarFieldEnum = {
  id: 'id',
  productId: 'productId',
  url: 'url',
  alt: 'alt',
  order: 'order',
  isPrimary: 'isPrimary',
  createdAt: 'createdAt'
};

exports.Prisma.CartScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  itemsJson: 'itemsJson',
  reminder1SentAt: 'reminder1SentAt',
  reminder24SentAt: 'reminder24SentAt',
  recoveredAt: 'recoveredAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.CartItemScalarFieldEnum = {
  id: 'id',
  cartId: 'cartId',
  variantId: 'variantId',
  quantity: 'quantity',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.WishlistScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  productId: 'productId',
  createdAt: 'createdAt'
};

exports.Prisma.OrderScalarFieldEnum = {
  id: 'id',
  orderNumber: 'orderNumber',
  userId: 'userId',
  addressId: 'addressId',
  status: 'status',
  paymentMode: 'paymentMode',
  subtotal: 'subtotal',
  discount: 'discount',
  total: 'total',
  couponId: 'couponId',
  awb: 'awb',
  courier: 'courier',
  trackingUrl: 'trackingUrl',
  adminNotes: 'adminNotes',
  isTest: 'isTest',
  deliveredAt: 'deliveredAt',
  returnedAmount: 'returnedAmount',
  refundStatus: 'refundStatus',
  cancelledAt: 'cancelledAt',
  cancelReason: 'cancelReason',
  cancelledBy: 'cancelledBy',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.OrderItemScalarFieldEnum = {
  id: 'id',
  orderId: 'orderId',
  variantId: 'variantId',
  quantity: 'quantity',
  price: 'price',
  mrp: 'mrp',
  createdAt: 'createdAt'
};

exports.Prisma.PaymentScalarFieldEnum = {
  id: 'id',
  orderId: 'orderId',
  method: 'method',
  gateway: 'gateway',
  gatewayOrderId: 'gatewayOrderId',
  gatewayPaymentId: 'gatewayPaymentId',
  razorpayPaymentId: 'razorpayPaymentId',
  razorpayOrderId: 'razorpayOrderId',
  razorpaySignature: 'razorpaySignature',
  status: 'status',
  amount: 'amount',
  rawPayload: 'rawPayload',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.RefundScalarFieldEnum = {
  id: 'id',
  orderId: 'orderId',
  paymentId: 'paymentId',
  razorpayRefundId: 'razorpayRefundId',
  activeOrderId: 'activeOrderId',
  destination: 'destination',
  amount: 'amount',
  status: 'status',
  speedRequested: 'speedRequested',
  speedProcessed: 'speedProcessed',
  reason: 'reason',
  failureReason: 'failureReason',
  createdBy: 'createdBy',
  createdAt: 'createdAt',
  processedAt: 'processedAt'
};

exports.Prisma.WalletTransactionScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  type: 'type',
  amount: 'amount',
  reason: 'reason',
  orderId: 'orderId',
  refundId: 'refundId',
  note: 'note',
  createdBy: 'createdBy',
  balanceAfter: 'balanceAfter',
  createdAt: 'createdAt'
};

exports.Prisma.PaymentEventScalarFieldEnum = {
  id: 'id',
  paymentId: 'paymentId',
  eventName: 'eventName',
  payload: 'payload',
  createdAt: 'createdAt'
};

exports.Prisma.ShipmentScalarFieldEnum = {
  id: 'id',
  orderId: 'orderId',
  awb: 'awb',
  courier: 'courier',
  shiprocketOrderId: 'shiprocketOrderId',
  shipmentId: 'shipmentId',
  trackingStatus: 'trackingStatus',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.CouponScalarFieldEnum = {
  id: 'id',
  code: 'code',
  type: 'type',
  value: 'value',
  minOrder: 'minOrder',
  maxDiscount: 'maxDiscount',
  usageLimit: 'usageLimit',
  usedCount: 'usedCount',
  perUserLimit: 'perUserLimit',
  startsAt: 'startsAt',
  expiresAt: 'expiresAt',
  active: 'active',
  isInfluencer: 'isInfluencer',
  discountType: 'discountType',
  discountValue: 'discountValue',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.NotificationLogScalarFieldEnum = {
  id: 'id',
  type: 'type',
  to: 'to',
  message: 'message',
  status: 'status',
  error: 'error',
  metadata: 'metadata',
  createdAt: 'createdAt'
};

exports.Prisma.OfferScalarFieldEnum = {
  id: 'id',
  title: 'title',
  type: 'type',
  value: 'value',
  startsAt: 'startsAt',
  endsAt: 'endsAt',
  appliesTo: 'appliesTo',
  isActive: 'isActive',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.StockMovementScalarFieldEnum = {
  id: 'id',
  variantId: 'variantId',
  change: 'change',
  reason: 'reason',
  orderId: 'orderId',
  createdAt: 'createdAt'
};

exports.Prisma.BannerScalarFieldEnum = {
  id: 'id',
  title: 'title',
  headline: 'headline',
  subheadline: 'subheadline',
  image: 'image',
  mobileImage: 'mobileImage',
  link: 'link',
  ctaText: 'ctaText',
  badge: 'badge',
  order: 'order',
  sortOrder: 'sortOrder',
  isActive: 'isActive',
  active: 'active',
  startsAt: 'startsAt',
  endsAt: 'endsAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SearchLogScalarFieldEnum = {
  id: 'id',
  query: 'query',
  resultsCount: 'resultsCount',
  userId: 'userId',
  createdAt: 'createdAt'
};

exports.Prisma.AffiliateScalarFieldEnum = {
  id: 'id',
  name: 'name',
  code: 'code',
  phone: 'phone',
  email: 'email',
  commissionType: 'commissionType',
  commissionValue: 'commissionValue',
  customerRewardCouponId: 'customerRewardCouponId',
  isActive: 'isActive',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.AffiliateClickScalarFieldEnum = {
  id: 'id',
  affiliateId: 'affiliateId',
  ipHash: 'ipHash',
  userAgent: 'userAgent',
  createdAt: 'createdAt'
};

exports.Prisma.AffiliateConversionScalarFieldEnum = {
  id: 'id',
  affiliateId: 'affiliateId',
  userId: 'userId',
  orderId: 'orderId',
  type: 'type',
  commissionAmount: 'commissionAmount',
  status: 'status',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.LoginHistoryScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  ip: 'ip',
  userAgent: 'userAgent',
  loggedInAt: 'loggedInAt'
};

exports.Prisma.OrderTimelineScalarFieldEnum = {
  id: 'id',
  orderId: 'orderId',
  status: 'status',
  note: 'note',
  by: 'by',
  at: 'at'
};

exports.Prisma.OrderStatusLogScalarFieldEnum = {
  id: 'id',
  orderId: 'orderId',
  from: 'from',
  to: 'to',
  changedBy: 'changedBy',
  note: 'note',
  createdAt: 'createdAt'
};

exports.Prisma.MessageScalarFieldEnum = {
  id: 'id',
  name: 'name',
  contact: 'contact',
  topic: 'topic',
  text: 'text',
  status: 'status',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.AdminActivityLogScalarFieldEnum = {
  id: 'id',
  adminId: 'adminId',
  action: 'action',
  targetType: 'targetType',
  targetId: 'targetId',
  details: 'details',
  createdAt: 'createdAt'
};

exports.Prisma.HomepageSectionScalarFieldEnum = {
  id: 'id',
  key: 'key',
  type: 'type',
  name: 'name',
  contentJson: 'contentJson',
  draftJson: 'draftJson',
  isVisible: 'isVisible',
  sortOrder: 'sortOrder',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ReelScalarFieldEnum = {
  id: 'id',
  title: 'title',
  videoUrl: 'videoUrl',
  poster: 'poster',
  step: 'step',
  productName: 'productName',
  productSlug: 'productSlug',
  productImage: 'productImage',
  price: 'price',
  comparePrice: 'comparePrice',
  sortOrder: 'sortOrder',
  active: 'active',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.FaqScalarFieldEnum = {
  id: 'id',
  question: 'question',
  answer: 'answer',
  category: 'category',
  sortOrder: 'sortOrder',
  active: 'active',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.ReviewScalarFieldEnum = {
  id: 'id',
  authorName: 'authorName',
  authorImage: 'authorImage',
  rating: 'rating',
  headline: 'headline',
  comment: 'comment',
  productName: 'productName',
  productSlug: 'productSlug',
  isVerified: 'isVerified',
  status: 'status',
  sortOrder: 'sortOrder',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.SiteSettingScalarFieldEnum = {
  id: 'id',
  key: 'key',
  value: 'value',
  type: 'type',
  group: 'group',
  label: 'label',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.PageScalarFieldEnum = {
  id: 'id',
  key: 'key',
  slug: 'slug',
  title: 'title',
  contentHtml: 'contentHtml',
  seoTitle: 'seoTitle',
  seoDescription: 'seoDescription',
  metaTitle: 'metaTitle',
  metaDescription: 'metaDescription',
  published: 'published',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.PageSectionScalarFieldEnum = {
  id: 'id',
  pageId: 'pageId',
  key: 'key',
  type: 'type',
  title: 'title',
  description: 'description',
  isVisible: 'isVisible',
  sortOrder: 'sortOrder',
  startsAt: 'startsAt',
  endsAt: 'endsAt',
  draftData: 'draftData',
  publishedData: 'publishedData',
  updatedBy: 'updatedBy',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.PageSectionVersionScalarFieldEnum = {
  id: 'id',
  sectionId: 'sectionId',
  data: 'data',
  createdBy: 'createdBy',
  createdAt: 'createdAt'
};

exports.Prisma.SiteSettingsScalarFieldEnum = {
  id: 'id',
  brandName: 'brandName',
  logo: 'logo',
  favicon: 'favicon',
  supportEmail: 'supportEmail',
  helplinePhone: 'helplinePhone',
  whatsapp: 'whatsapp',
  supportHours: 'supportHours',
  address: 'address',
  socialLinks: 'socialLinks',
  announcementMessages: 'announcementMessages',
  welcomeCouponCode: 'welcomeCouponCode',
  freeDeliveryLimit: 'freeDeliveryLimit',
  codFee: 'codFee',
  prepaidDiscountPercent: 'prepaidDiscountPercent',
  commissionReturnDays: 'commissionReturnDays',
  refundSpeed: 'refundSpeed',
  walletBonusPercent: 'walletBonusPercent',
  walletCreditExpiryDays: 'walletCreditExpiryDays',
  walletTermsText: 'walletTermsText',
  updatedAt: 'updatedAt'
};

exports.Prisma.InfluencerScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  isActive: 'isActive',
  notes: 'notes',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.InfluencerCodeScalarFieldEnum = {
  id: 'id',
  influencerId: 'influencerId',
  name: 'name',
  code: 'code',
  slug: 'slug',
  couponId: 'couponId',
  customerDiscountType: 'customerDiscountType',
  customerDiscountValue: 'customerDiscountValue',
  commissionType: 'commissionType',
  commissionValue: 'commissionValue',
  startsAt: 'startsAt',
  endsAt: 'endsAt',
  isPaused: 'isPaused',
  minOrder: 'minOrder',
  usageLimit: 'usageLimit',
  usedCount: 'usedCount',
  reminderSentAt: 'reminderSentAt',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.InfluencerClickScalarFieldEnum = {
  id: 'id',
  influencerId: 'influencerId',
  influencerCodeId: 'influencerCodeId',
  ipHash: 'ipHash',
  userAgent: 'userAgent',
  createdAt: 'createdAt'
};

exports.Prisma.InfluencerOrderScalarFieldEnum = {
  id: 'id',
  influencerId: 'influencerId',
  influencerCodeId: 'influencerCodeId',
  orderId: 'orderId',
  orderAmount: 'orderAmount',
  commissionBaseAmount: 'commissionBaseAmount',
  commissionAmount: 'commissionAmount',
  status: 'status',
  approvedAt: 'approvedAt',
  paidAt: 'paidAt',
  payoutId: 'payoutId',
  createdAt: 'createdAt',
  updatedAt: 'updatedAt'
};

exports.Prisma.InfluencerPayoutScalarFieldEnum = {
  id: 'id',
  influencerId: 'influencerId',
  amount: 'amount',
  referenceNumber: 'referenceNumber',
  note: 'note',
  paidBy: 'paidBy',
  ordersCount: 'ordersCount',
  createdAt: 'createdAt'
};

exports.Prisma.NotificationScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  title: 'title',
  body: 'body',
  link: 'link',
  readAt: 'readAt',
  createdAt: 'createdAt'
};

exports.Prisma.MediaScalarFieldEnum = {
  id: 'id',
  url: 'url',
  alt: 'alt',
  width: 'width',
  height: 'height',
  createdAt: 'createdAt'
};

exports.Prisma.PagePermissionScalarFieldEnum = {
  id: 'id',
  userId: 'userId',
  pageKey: 'pageKey',
  createdAt: 'createdAt'
};

exports.Prisma.SortOrder = {
  asc: 'asc',
  desc: 'desc'
};

exports.Prisma.NullableJsonNullValueInput = {
  DbNull: Prisma.DbNull,
  JsonNull: Prisma.JsonNull
};

exports.Prisma.JsonNullValueInput = {
  JsonNull: Prisma.JsonNull
};

exports.Prisma.QueryMode = {
  default: 'default',
  insensitive: 'insensitive'
};

exports.Prisma.NullsOrder = {
  first: 'first',
  last: 'last'
};

exports.Prisma.JsonNullValueFilter = {
  DbNull: Prisma.DbNull,
  JsonNull: Prisma.JsonNull,
  AnyNull: Prisma.AnyNull
};
exports.AdminRole = exports.$Enums.AdminRole = {
  ADMIN: 'ADMIN',
  STAFF: 'STAFF'
};

exports.OrderStatus = exports.$Enums.OrderStatus = {
  PLACED: 'PLACED',
  CONFIRMED: 'CONFIRMED',
  PACKED: 'PACKED',
  SHIPPED: 'SHIPPED',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
  RTO: 'RTO',
  RETURNED: 'RETURNED'
};

exports.PaymentMode = exports.$Enums.PaymentMode = {
  COD: 'COD',
  PREPAID: 'PREPAID'
};

exports.OrderRefundStatus = exports.$Enums.OrderRefundStatus = {
  NONE: 'NONE',
  PENDING: 'PENDING',
  PROCESSED: 'PROCESSED',
  FAILED: 'FAILED'
};

exports.PaymentMethod = exports.$Enums.PaymentMethod = {
  RAZORPAY: 'RAZORPAY',
  WALLET: 'WALLET',
  COD: 'COD',
  MOCK: 'MOCK'
};

exports.PaymentStatus = exports.$Enums.PaymentStatus = {
  PENDING: 'PENDING',
  COD_PENDING: 'COD_PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED'
};

exports.RefundDestination = exports.$Enums.RefundDestination = {
  WALLET: 'WALLET',
  ORIGINAL: 'ORIGINAL'
};

exports.RefundStatus = exports.$Enums.RefundStatus = {
  PENDING: 'PENDING',
  PROCESSED: 'PROCESSED',
  FAILED: 'FAILED'
};

exports.WalletTransactionType = exports.$Enums.WalletTransactionType = {
  CREDIT: 'CREDIT',
  DEBIT: 'DEBIT'
};

exports.WalletTransactionReason = exports.$Enums.WalletTransactionReason = {
  REFUND: 'REFUND',
  ORDER_PAYMENT: 'ORDER_PAYMENT',
  ADMIN_ADJUSTMENT: 'ADMIN_ADJUSTMENT',
  BONUS: 'BONUS'
};

exports.CouponType = exports.$Enums.CouponType = {
  PERCENT: 'PERCENT',
  FLAT: 'FLAT'
};

exports.CouponDiscountType = exports.$Enums.CouponDiscountType = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED: 'FIXED'
};

exports.CommissionType = exports.$Enums.CommissionType = {
  PERCENT: 'PERCENT',
  FLAT: 'FLAT'
};

exports.ConversionType = exports.$Enums.ConversionType = {
  SIGNUP: 'SIGNUP',
  ORDER: 'ORDER'
};

exports.ConversionStatus = exports.$Enums.ConversionStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  PAID: 'PAID'
};

exports.MessageStatus = exports.$Enums.MessageStatus = {
  NEW: 'NEW',
  DONE: 'DONE'
};

exports.InfluencerOrderStatus = exports.$Enums.InfluencerOrderStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  PAID: 'PAID',
  CANCELLED: 'CANCELLED'
};

exports.Prisma.ModelName = {
  User: 'User',
  AdminUser: 'AdminUser',
  AdminLoginHistory: 'AdminLoginHistory',
  Otp: 'Otp',
  Address: 'Address',
  Category: 'Category',
  Product: 'Product',
  ProductBundleItem: 'ProductBundleItem',
  ProductVariant: 'ProductVariant',
  ProductImage: 'ProductImage',
  Cart: 'Cart',
  CartItem: 'CartItem',
  Wishlist: 'Wishlist',
  Order: 'Order',
  OrderItem: 'OrderItem',
  Payment: 'Payment',
  Refund: 'Refund',
  WalletTransaction: 'WalletTransaction',
  PaymentEvent: 'PaymentEvent',
  Shipment: 'Shipment',
  Coupon: 'Coupon',
  NotificationLog: 'NotificationLog',
  Offer: 'Offer',
  StockMovement: 'StockMovement',
  Banner: 'Banner',
  SearchLog: 'SearchLog',
  Affiliate: 'Affiliate',
  AffiliateClick: 'AffiliateClick',
  AffiliateConversion: 'AffiliateConversion',
  LoginHistory: 'LoginHistory',
  OrderTimeline: 'OrderTimeline',
  OrderStatusLog: 'OrderStatusLog',
  Message: 'Message',
  AdminActivityLog: 'AdminActivityLog',
  HomepageSection: 'HomepageSection',
  Reel: 'Reel',
  Faq: 'Faq',
  Review: 'Review',
  SiteSetting: 'SiteSetting',
  Page: 'Page',
  PageSection: 'PageSection',
  PageSectionVersion: 'PageSectionVersion',
  SiteSettings: 'SiteSettings',
  Influencer: 'Influencer',
  InfluencerCode: 'InfluencerCode',
  InfluencerClick: 'InfluencerClick',
  InfluencerOrder: 'InfluencerOrder',
  InfluencerPayout: 'InfluencerPayout',
  Notification: 'Notification',
  Media: 'Media',
  PagePermission: 'PagePermission'
};

/**
 * This is a stub Prisma Client that will error at runtime if called.
 */
class PrismaClient {
  constructor() {
    return new Proxy(this, {
      get(target, prop) {
        let message
        const runtime = getRuntime()
        if (runtime.isEdge) {
          message = `PrismaClient is not configured to run in ${runtime.prettyName}. In order to run Prisma Client on edge runtime, either:
- Use Prisma Accelerate: https://pris.ly/d/accelerate
- Use Driver Adapters: https://pris.ly/d/driver-adapters
`;
        } else {
          message = 'PrismaClient is unable to run in this browser environment, or has been bundled for the browser (running in `' + runtime.prettyName + '`).'
        }
        
        message += `
If this is unexpected, please open an issue: https://pris.ly/prisma-prisma-bug-report`

        throw new Error(message)
      }
    })
  }
}

exports.PrismaClient = PrismaClient

Object.assign(exports, Prisma)
