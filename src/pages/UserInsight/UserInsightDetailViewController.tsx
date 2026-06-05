import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import GetUserDetailAPI from "../../api/list/GetUserDetailAPI";
import ThumbnailManager from "../../utils/ThumbnailManager";
import { findRecruitSegmentTagByClusterId, getRecruitSegmentTag } from "./recruitSegmentTags";
import UserInsightDetailView from "./UserInsightDetailView";
import userDetailFixture from "./userDetailFixture";

type UserDetail = {
  userId: number;
  nickname: string;
  profileImage: string;
  sex: string;
  type: string;
  countryId: string;
  area: string;
  accountState: string;
  membershipType: string;
};

type FeedClusterInsight = {
  clusterId: string | number;
  modelId: string | number;
  viewCount: number;
  exampleImages: string[];
};

type RecruitClusterInsight = {
  recruitType: string;
  paymentGroup: string;
  clusterId: string | number;
  modelId: string | number;
  viewCount: number;
  groupLabel: string;
  segmentKey: string;
  postCount: number | null;
};

const typeLabel: Record<string, string> = {
  model: "모델",
  photo: "포토",
  beauty: "뷰티",
  company: "기업",
  normal: "미등록",
};

const sexLabel: Record<string, string> = {
  male: "남성",
  female: "여성",
  noneBinary: "알수없음",
};

const accountStateLabel: Record<string, string> = {
  normal: "활동중",
  pause: "정지",
  delete: "탈퇴",
};

const membershipTypeLabel: Record<string, string> = {
  none: "미가입",
  custom: "나만의 멤버십",
  all: "올인원 멤버십",
};

function getFirstString(value: any, fallback = "") {
  if (Array.isArray(value)) {
    const first = value[0];
    if (typeof first === "string") return first;
    if (first && typeof first === "object" && typeof first.image === "string") return first.image;
    return fallback;
  }

  return typeof value === "string" ? value : fallback;
}

function formatArea(area: any) {
  if (!Array.isArray(area) || area.length === 0) return "미등록";
  const names = area.map((item) => item?.name).filter(Boolean);
  return names.length > 0 ? names.join(", ") : "미등록";
}

function formatCountry(countryId: string | number) {
  if (Number(countryId) === 1) return "미국";
  if (Number(countryId) === 2) return "한국";
  return String(countryId ?? "-");
}

function normalizeUserDetail(data: any): UserDetail {
  return {
    userId: Number(data.userId ?? data.id ?? 0),
    nickname: data.nickname ?? data.name ?? "-",
    profileImage: getFirstString(data.profileImage, "/images/ic_profile_empty.png"),
    sex: sexLabel[data.sex] ?? data.sex ?? "-",
    type: typeLabel[data.type] ?? data.type ?? "-",
    countryId: formatCountry(data.countryId),
    area: formatArea(data.area),
    accountState: accountStateLabel[data.accountState] ?? data.accountState ?? "-",
    membershipType: membershipTypeLabel[data.membershipType] ?? data.membershipType ?? "-",
  };
}

function normalizeImages(value: any) {
  const source = Array.isArray(value) ? value : [];

  return source
    .map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object" && typeof item.image === "string") return item.image;
      return "";
    })
    .filter(Boolean)
    .slice(0, 3)
    .map((url) => ThumbnailManager.getThumbnailImage(url, 1));
}

function normalizeFeedClusters(data: any): FeedClusterInsight[] {
  const list =
    data.recentFeedClusters ??
    data.recentFeedCluster ??
    data.feedClusters ??
    data.feedClusterInsights ??
    [];

  if (!Array.isArray(list)) return [];

  return list.slice(0, 3).map((item) => ({
    clusterId: item.clusterId ?? item.cluster_id ?? item.clusterLabel ?? item.cluster_label ?? item.label ?? "-",
    modelId: item.modelId ?? item.model_id ?? "-",
    viewCount: Number(item.viewCount ?? item.count ?? 0),
    exampleImages: normalizeImages(item.exampleImages ?? item.images ?? item.image),
  }));
}

function normalizeRecruitClusters(data: any): RecruitClusterInsight[] {
  const list =
    data.recentRecruitClusters ??
    data.recentRecruitCluster ??
    data.recruitClusters ??
    data.recruitClusterInsights ??
    [];

  if (!Array.isArray(list)) return [];

  return list.slice(0, 3).map((item) => {
    const clusterId =
      item.clusterId ??
      item.cluster_id ??
      item.segmentId ??
      item.segment_id ??
      item.mergedSegmentId ??
      item.merged_segment_id ??
      -1;
    const modelId = item.modelId ?? item.model_id ?? "-";
    const recruitType = item.recruitType ?? item.recruit_type ?? "";
    const paymentGroup = item.paymentGroup ?? item.payment_group ?? "";
    const tag =
      recruitType && paymentGroup
        ? getRecruitSegmentTag(recruitType, paymentGroup, clusterId)
        : findRecruitSegmentTagByClusterId(clusterId);

    return {
      recruitType: recruitType || tag.recruitType,
      paymentGroup: paymentGroup || tag.paymentGroup,
      clusterId,
      modelId,
      viewCount: Number(item.viewCount ?? item.count ?? 0),
      groupLabel: tag.groupLabel,
      segmentKey: tag.segmentKey,
      postCount: tag.postCount,
    };
  });
}

export default function UserInsightDetailViewController() {
  const { userId } = useParams<{ userId: string }>();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isFixture, setIsFixture] = useState(false);
  const [user, setUser] = useState<UserDetail | null>(null);
  const [feedClusters, setFeedClusters] = useState<FeedClusterInsight[]>([]);
  const [recruitClusters, setRecruitClusters] = useState<RecruitClusterInsight[]>([]);

  useEffect(() => {
    loadUserDetail();
  }, [userId]);

  async function loadUserDetail() {
    if (!userId) return;

    try {
      setLoading(true);
      setErrorMessage("");
      setIsFixture(false);

      if (import.meta.env.DEV && userId === "fixture") {
        setUser(normalizeUserDetail(userDetailFixture));
        setFeedClusters(normalizeFeedClusters(userDetailFixture));
        setRecruitClusters(normalizeRecruitClusters(userDetailFixture));
        setIsFixture(true);
        return;
      }

      const result = await GetUserDetailAPI(userId);

      if (result?.isSuccessful) {
        setUser(normalizeUserDetail(result.data));
        setFeedClusters(normalizeFeedClusters(result.data));
        setRecruitClusters(normalizeRecruitClusters(result.data));
      } else {
        setErrorMessage("유저 상세 정보를 불러오지 못했습니다.");
      }
    } catch (error) {
      console.error(error);
      setErrorMessage("유저 상세 정보를 불러오는 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <UserInsightDetailView
      state={{
        loading,
        errorMessage,
        isFixture,
        user,
        feedClusters,
        recruitClusters,
      }}
    />
  );
}
