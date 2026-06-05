import Badge from "../../components/ui/badge/Badge";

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

interface Props {
  state: {
    loading: boolean;
    errorMessage: string;
    isFixture: boolean;
    user: UserDetail | null;
    feedClusters: FeedClusterInsight[];
    recruitClusters: RecruitClusterInsight[];
  };
}

function formatNumber(value: number | null | undefined) {
  if (typeof value !== "number" || Number.isNaN(value)) return "-";
  return value.toLocaleString();
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[160px] items-center justify-center rounded-xl border border-dashed border-gray-200 px-6 py-8 text-sm text-gray-500 dark:border-white/10 dark:text-gray-400">
      {children}
    </div>
  );
}

function ProfileCard({ user }: { user: UserDetail }) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-white/5">
      <div className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-5">
          <img
            src={user.profileImage}
            alt={user.nickname}
            className="size-20 shrink-0 rounded-full object-cover"
          />

          <div>
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90">
              {user.nickname}
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              User ID : {user.userId}
            </p>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              {user.sex} | {user.type} | {user.countryId} | {user.area}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 md:justify-end">
          <Badge color={user.accountState === "활동중" ? "success" : "warning"}>
            {user.accountState}
          </Badge>
          <Badge color={user.membershipType === "미가입" ? "light" : "primary"}>
            {user.membershipType}
          </Badge>
        </div>
      </div>
    </div>
  );
}

function FeedClusterCards({ clusters }: { clusters: FeedClusterInsight[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-white/5">
      <div className="border-b border-gray-100 px-6 py-4 dark:border-white/10">
        <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">
          최근 7일 본 피드 클러스터 Top 3
        </h3>
      </div>

      <div className="p-6">
        {clusters.length === 0 ? (
          <EmptyState>최근 7일 피드 클러스터 데이터가 없습니다.</EmptyState>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3">
            {clusters.map((cluster, index) => (
              <div
                key={`${cluster.clusterId}_${cluster.modelId}_${index}`}
                className="rounded-lg border border-gray-200 p-4 dark:border-white/10"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
                      Cluster {cluster.clusterId}
                    </p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      조회 {formatNumber(cluster.viewCount)}회
                    </p>
                    {cluster.modelId !== "-" && (
                      <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                        Model {cluster.modelId}
                      </p>
                    )}
                  </div>
                  <Badge color="primary" size="sm">
                    Top {index + 1}
                  </Badge>
                </div>

                {cluster.exampleImages.length === 0 ? (
                  <div className="mt-4 flex h-28 items-center justify-center rounded-lg bg-gray-50 text-xs text-gray-400 dark:bg-white/5">
                    예시 이미지 없음
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {cluster.exampleImages.map((image, imageIndex) => (
                      <div
                        key={`${cluster.clusterId}_${imageIndex}`}
                        className="relative aspect-square overflow-hidden rounded-lg bg-gray-100 dark:bg-white/5"
                      >
                        <img
                          src={image}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function RecruitClusterCards({ clusters }: { clusters: RecruitClusterInsight[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-white/5">
      <div className="border-b border-gray-100 px-6 py-4 dark:border-white/10">
        <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">
          최근 7일 본 구인글 클러스터 Top 3
        </h3>
      </div>

      <div className="p-6">
        {clusters.length === 0 ? (
          <EmptyState>최근 7일 구인글 클러스터 데이터가 없습니다.</EmptyState>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3">
            {clusters.map((cluster, index) => (
              <div
                key={`${cluster.recruitType}_${cluster.paymentGroup}_${cluster.clusterId}_${cluster.modelId}_${index}`}
                className="rounded-lg border border-gray-200 p-4 dark:border-white/10"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
                      {cluster.groupLabel}
                    </p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      조회 {formatNumber(cluster.viewCount)}회
                    </p>
                  </div>
                  <Badge color="primary" size="sm">
                    Top {index + 1}
                  </Badge>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {cluster.segmentKey.split("·").map((tag) => (
                    <Badge key={tag} color="light" size="sm">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                  Cluster {cluster.clusterId}
                  {cluster.modelId !== "-" ? ` · Model ${cluster.modelId}` : ""}
                  {cluster.postCount != null ? ` · 전체 ${formatNumber(cluster.postCount)}개` : ""}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function UserInsightDetailView({ state }: Props) {
  if (state.loading) {
    return (
      <div className="flex min-h-[360px] items-center justify-center rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-400">
        불러오는 중...
      </div>
    );
  }

  if (state.errorMessage) {
    return (
      <div className="rounded-xl border border-error-200 bg-error-50 px-6 py-4 text-sm text-error-600 dark:border-error-500/20 dark:bg-error-500/10 dark:text-error-400">
        {state.errorMessage}
      </div>
    );
  }

  if (!state.user) {
    return (
      <div className="flex min-h-[360px] items-center justify-center rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-400">
        표시할 유저 정보가 없습니다.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {state.isFixture && (
        <div className="rounded-xl border border-warning-200 bg-warning-50 px-6 py-4 text-sm text-warning-700 dark:border-warning-500/20 dark:bg-warning-500/10 dark:text-warning-300">
          로컬 fixture 데이터로 표시 중입니다. 백엔드 API 호출 없이 /user/detail/fixture에서만 동작합니다.
        </div>
      )}
      <ProfileCard user={state.user} />
      <FeedClusterCards clusters={state.feedClusters} />
      <RecruitClusterCards clusters={state.recruitClusters} />
    </div>
  );
}
