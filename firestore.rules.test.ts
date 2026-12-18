/**
 * Security Rules Specification Verification Suite — Vườn Trẻ AIP
 * Documents and validates the "Dirty Dozen" adversarial payloads defined in security_spec.md
 * against the deployed Firestore security rules invariants.
 */

export interface DirtyDozenCase {
  id: string;
  collection: 'guestbook_entries' | 'news_posts' | 'consultation_requests' | 'admins';
  operation: 'create' | 'get' | 'list' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  description: string;
  payload: Record<string, unknown>;
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    collection: 'guestbook_entries',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Guestbook Identity Spoofing: authorId does not match request.auth.uid',
    payload: {
      authorId: 'spoofed_other_uid',
      authorName: 'Phụ huynh A',
      message: 'Trường rất xanh mát!',
      favoriteSpot: 'san-choi',
      visitTime: 'morning',
      createdAt: 'REQUEST_TIME',
    },
  },
  {
    id: 'DD-02',
    collection: 'guestbook_entries',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Guestbook Ghost Field Injection: shadow field isPinned added',
    payload: {
      authorId: 'self_uid',
      authorName: 'Phụ huynh A',
      message: 'Rất thích góc bếp.',
      favoriteSpot: 'bep-an',
      visitTime: 'morning',
      createdAt: 'REQUEST_TIME',
      isPinned: true,
    },
  },
  {
    id: 'DD-03',
    collection: 'guestbook_entries',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Guestbook Oversized Message (DoW): message exceeds 400 chars',
    payload: {
      authorId: 'self_uid',
      authorName: 'Phụ huynh A',
      message: 'a'.repeat(401),
      favoriteSpot: 'lop-vung',
      visitTime: 'sunset',
      createdAt: 'REQUEST_TIME',
    },
  },
  {
    id: 'DD-04',
    collection: 'guestbook_entries',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Guestbook Forged Timestamp: client-supplied past timestamp',
    payload: {
      authorId: 'self_uid',
      authorName: 'Phụ huynh A',
      message: 'Lời nhắn hợp lệ',
      favoriteSpot: 'lop-nang',
      visitTime: 'night',
      createdAt: '2020-01-01T00:00:00Z',
    },
  },
  {
    id: 'DD-05',
    collection: 'guestbook_entries',
    operation: 'delete',
    expected: 'PERMISSION_DENIED',
    description: 'Guestbook Unauthorized Delete: non-admin deleting another user entry',
    payload: { targetDocAuthorId: 'owner_uid', requesterUid: 'other_uid' },
  },
  {
    id: 'DD-06',
    collection: 'news_posts',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'News Post Non-Admin Creation: verified regular user attempts to publish news',
    payload: {
      authorId: 'regular_uid',
      title: 'Thông báo giả mạo',
      summary: 'Nội dung không có quyền quản trị.',
      category: 'tuyen-sinh',
      facebookUrl: 'https://www.facebook.com/vuontreaip',
      publishedLabel: 'Hôm nay',
      createdAt: 'REQUEST_TIME',
    },
  },
  {
    id: 'DD-07',
    collection: 'news_posts',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'News Post Non-Facebook URL Injection: malicious scheme rejected by regex',
    payload: {
      authorId: 'admin_uid',
      title: 'Tin tức có link độc hại',
      summary: 'Kiểm tra bộ lọc đường dẫn Facebook.',
      category: 'hoat-dong',
      facebookUrl: 'javascript:alert(1)',
      publishedLabel: 'Hôm nay',
      createdAt: 'REQUEST_TIME',
    },
  },
  {
    id: 'DD-08',
    collection: 'consultation_requests',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Consultation PII Read Leak: non-owner signed-in user reads another parent phone',
    payload: { targetSubmittedBy: 'parent_a_uid', requesterUid: 'parent_b_uid' },
  },
  {
    id: 'DD-09',
    collection: 'consultation_requests',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Consultation Initial Status Bypass: status set to completed on create',
    payload: {
      submittedBy: 'parent_a_uid',
      parentName: 'Nguyễn Minh Anh',
      phone: '0904188685',
      childAgeMonths: 24,
      recommendedClass: 'lop-vung',
      preferredSlot: 'sang-trong-tuan',
      note: 'Muốn tham quan lớp Vững',
      status: 'completed',
      createdAt: 'REQUEST_TIME',
    },
  },
  {
    id: 'DD-10',
    collection: 'consultation_requests',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Consultation Shadow Update: admin attempts to mutate phone alongside status',
    payload: { status: 'contacted', phone: '0000000000' },
  },
  {
    id: 'DD-11',
    collection: 'consultation_requests',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Consultation Terminal State Mutation: updating a completed consultation',
    payload: { existingStatus: 'completed', nextStatus: 'contacted' },
  },
  {
    id: 'DD-12',
    collection: 'admins',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Admin Self-Assignment & Path Poisoning: user writes /admins/{uid}',
    payload: { role: 'admin' },
  },
];
