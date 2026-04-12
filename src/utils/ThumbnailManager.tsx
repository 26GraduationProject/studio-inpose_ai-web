/* thumbnailManager.ts -------------------------------------------------- */
type Replacement = { origin: string; cdn: string };

/** S3 ↔︎ CloudFront 매핑 테이블 (1:1) */
const MAP: Replacement[] = [
  {
    origin: "https://inpose.s3.ap-northeast-2.amazonaws.com/",
    cdn:    "https://dlgd4icdfkcg4.cloudfront.net/",
  },
  {
    origin: "https://s3-inpose.s3.ap-northeast-2.amazonaws.com/",
    cdn:    "https://ddjjomfo6hmrj.cloudfront.net/",
  },
  {
    origin: "https://s3-inpose-us-east-1.s3.amazonaws.com/",
    cdn:    "https://d1r7ikmrhyio5o.cloudfront.net/",
  },
];

/** 썸네일 px 리스트(index용) */
const SIZES = [128, 384, 768, 1024, 2048] as const;

const QUALITY = 100;
const FORMAT  = "jpeg";

/* ---------------- 내부 유틸 ---------------- */
const toCDN = (url: string) =>
  MAP.reduce(
    (u, { origin, cdn }) => (u.startsWith(origin) ? u.replace(origin, cdn) : u),
    url,
  );

const toOrigin = (url: string) =>
  MAP.reduce(
    (u, { origin, cdn }) => (u.startsWith(cdn) ? u.replace(cdn, origin) : u),
    url,
  );

/* ---------------- 공개 API ---------------- */

/** 썸네일 URL 생성 */
function getThumbnailImage(url: string, sizeIdx: number) {
  const cdnURL = toCDN(url);                      // S3 → CDN
  const size   = SIZES[sizeIdx] ?? sizeIdx;       // 인덱스|숫자
  const sep    = cdnURL.includes("?") ? "&" : "?";
  return `${cdnURL}${sep}w=${size}&h=${size}&q=${QUALITY}&f=${FORMAT}`;
}

/** 오리진(S3) URL 복원 */
function getOriginImage(url: string) {
  const clean = url.split("?")[0];                // 파라미터 제거
  return toOrigin(clean);                         // CDN → S3
}

/* ------------ 내보내기 ------------ */
export { getThumbnailImage, getOriginImage };
export default { getThumbnailImage, getOriginImage }; // 객체형 default