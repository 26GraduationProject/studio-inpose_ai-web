type SegmentInfo = {
  segmentKey: string;
  postCount: number;
};

type PaymentGroupInfo = {
  label: string;
  segments: Record<string, SegmentInfo>;
};

type RecruitType = "model" | "beauty" | "photo";
type PaymentGroup = "n2" | "n3" | "pay";

const recruitSegmentTags: Record<RecruitType, Record<PaymentGroup, PaymentGroupInfo>> = {
  photo: {
    n2: {
      label: "포토 × 상호무페이",
      segments: {
        "40": { segmentKey: "포트폴리오·스튜디오·경력 무관·1회성", postCount: 303 },
        "41": { segmentKey: "스냅·1회성", postCount: 271 },
        "42": { segmentKey: "프로필·증명사진·스튜디오·경력 무관·1회성", postCount: 115 },
        "43": { segmentKey: "뷰티·메이크업·스튜디오·1회성", postCount: 77 },
        "44": { segmentKey: "웨딩·1회성", postCount: 44 },
        "45": { segmentKey: "야외·1회성", postCount: 30 },
        "-1": { segmentKey: "정보 부족형", postCount: 20 },
      },
    },
    n3: {
      label: "포토 × 협찬",
      segments: {
        "46": { segmentKey: "경력 무관·1회성", postCount: 5 },
        "-1": { segmentKey: "정보 부족형", postCount: 1 },
      },
    },
    pay: {
      label: "포토 × 페이",
      segments: {
        "47": { segmentKey: "1회성", postCount: 104 },
        "-1": { segmentKey: "정보 부족형", postCount: 9 },
      },
    },
  },
  model: {
    n2: {
      label: "모델 × 상호무페이",
      segments: {
        "0": { segmentKey: "포트폴리오·스냅·1회성", postCount: 1321 },
        "1": { segmentKey: "포트폴리오·스튜디오·경력 무관·1회성", postCount: 674 },
        "2": { segmentKey: "스튜디오·펌·경력 무관·1회성", postCount: 601 },
        "3": { segmentKey: "뷰티·메이크업·경력 무관·1회성", postCount: 498 },
        "4": { segmentKey: "헤어 시술 미언급·경력 무관·1회성", postCount: 385 },
        "5": { segmentKey: "포트폴리오·경력 무관·1회성", postCount: 330 },
        "6": { segmentKey: "컷·경력 무관·1회성", postCount: 241 },
        "7": { segmentKey: "포트폴리오·웨딩·경력 무관·1회성", postCount: 197 },
        "8": { segmentKey: "컬러·경력 무관·1회성", postCount: 158 },
        "9": { segmentKey: "프로필·증명사진·스튜디오·경력 무관·1회성", postCount: 138 },
        "10": { segmentKey: "속눈썹·1회성", postCount: 78 },
        "11": { segmentKey: "눈썹 타투·1회성", postCount: 66 },
        "12": { segmentKey: "야외·경력 무관·1회성", postCount: 62 },
        "13": { segmentKey: "패션·룩북·화보·1회성", postCount: 55 },
        "14": { segmentKey: "포트폴리오·커플·1회성", postCount: 45 },
        "-1": { segmentKey: "정보 부족형", postCount: 59 },
      },
    },
    n3: {
      label: "모델 × 협찬",
      segments: {
        "15": { segmentKey: "스튜디오·펌·경력 무관·1회성", postCount: 415 },
        "16": { segmentKey: "뷰티·메이크업·경력 무관·1회성", postCount: 177 },
        "17": { segmentKey: "헤어 시술 미언급·경력 무관·1회성", postCount: 145 },
        "18": { segmentKey: "포트폴리오·경력 무관·1회성", postCount: 122 },
        "19": { segmentKey: "컷·경력 무관·1회성", postCount: 78 },
        "-1": { segmentKey: "정보 부족형", postCount: 2 },
      },
    },
    pay: {
      label: "모델 × 페이",
      segments: {
        "20": { segmentKey: "뷰티·메이크업·경력 무관·1회성", postCount: 476 },
        "21": { segmentKey: "포트폴리오·경력 무관·1회성", postCount: 358 },
        "22": { segmentKey: "스냅·경력 무관·1회성", postCount: 179 },
        "23": { segmentKey: "헤어 시술 미언급·경력 무관·1회성", postCount: 114 },
        "24": { segmentKey: "패션·룩북·화보·경력 무관", postCount: 106 },
        "25": { segmentKey: "경력 무관·1회성", postCount: 93 },
        "26": { segmentKey: "스튜디오·펌·경력 무관·1회성", postCount: 82 },
        "27": { segmentKey: "눈썹 타투·1회성", postCount: 36 },
        "28": { segmentKey: "야외·1회성", postCount: 25 },
        "-1": { segmentKey: "정보 부족형", postCount: 23 },
      },
    },
  },
  beauty: {
    n2: {
      label: "뷰티 × 상호무페이",
      segments: {
        "29": { segmentKey: "포트폴리오·스튜디오·경력 무관·1회성", postCount: 411 },
        "30": { segmentKey: "헤어 시술 미언급·경력 무관·1회성", postCount: 243 },
        "31": { segmentKey: "뷰티·메이크업·1회성", postCount: 237 },
        "32": { segmentKey: "펌·경력 무관·1회성", postCount: 120 },
        "33": { segmentKey: "스냅·1회성", postCount: 50 },
        "34": { segmentKey: "속눈썹·1회성", postCount: 43 },
        "35": { segmentKey: "프로필·증명사진·스튜디오·경력 무관·1회성", postCount: 39 },
        "-1": { segmentKey: "정보 부족형", postCount: 1 },
      },
    },
    n3: {
      label: "뷰티 × 협찬",
      segments: {
        "36": { segmentKey: "포트폴리오·펌·경력 무관·1회성", postCount: 156 },
        "37": { segmentKey: "헤어 시술 미언급·경력 무관·1회성", postCount: 68 },
        "38": { segmentKey: "스튜디오", postCount: 53 },
      },
    },
    pay: {
      label: "뷰티 × 페이",
      segments: {
        "39": { segmentKey: "경력 무관·1회성", postCount: 202 },
      },
    },
  },
};

const recruitTypeLabel: Record<string, string> = {
  model: "모델",
  beauty: "뷰티",
  photo: "포토",
};

const paymentGroupLabel: Record<string, string> = {
  n2: "상호무페이",
  n3: "협찬",
  pay: "페이",
};

export function getRecruitSegmentTag(
  recruitType: string,
  paymentGroup: string,
  segmentId: string | number
) {
  const typeMap = recruitSegmentTags[recruitType as RecruitType];
  const group = typeMap?.[paymentGroup as PaymentGroup];
  const segment = group?.segments[String(segmentId)];

  return {
    groupLabel:
      group?.label ??
      `${recruitTypeLabel[recruitType] ?? recruitType} × ${
        paymentGroupLabel[paymentGroup] ?? paymentGroup
      }`,
    segmentKey: segment?.segmentKey ?? (Number(segmentId) === -1 ? "정보 부족형" : "태그 정보 없음"),
    postCount: segment?.postCount ?? null,
  };
}

export function findRecruitSegmentTagByClusterId(clusterId: string | number) {
  const targetId = String(clusterId);

  for (const [recruitType, paymentGroups] of Object.entries(recruitSegmentTags)) {
    for (const [paymentGroup, group] of Object.entries(paymentGroups)) {
      const segment = group.segments[targetId];

      if (segment) {
        return {
          recruitType,
          paymentGroup,
          groupLabel: group.label,
          segmentKey: segment.segmentKey,
          postCount: segment.postCount,
        };
      }
    }
  }

  return {
    recruitType: "",
    paymentGroup: "",
    groupLabel: "구인글 클러스터",
    segmentKey: Number(clusterId) === -1 ? "정보 부족형" : "태그 정보 없음",
    postCount: null,
  };
}

export { paymentGroupLabel, recruitTypeLabel };
