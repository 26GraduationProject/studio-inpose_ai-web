import Badge from "../../components/ui/badge/Badge";
import PagerView from "../../components/PagerView";
import clsx from "clsx";

type ClusterTabItem = {
  label: number;
  count: number;
};

type RecruitRow = {
  recruitId: number;
  title: string;
  payment: string | number | null;
  type: string;
  userType: string;
  text: string;
};

type ActiveCluster = {
  traits: {
    size_in_clustering_profile?: number;
    dominant_attribute_values?: Record<string, string>;
    attribute_value_ratios?: Record<string, Record<string, number>>;
  } | null;
  postCount: number;
} | null;

interface Props {
  state: {
    loading: boolean;
    errorMessage: string;
    metadata: {
      recruitType: string;
      fileStem: string;
      k: number | null;
      silhouetteScore: number | null;
      clusterCount: number;
      totalPosts: number;
    } | null;
    clusterTabs: ClusterTabItem[];
    activeClusterLabel: number | null;
    activeCluster: ActiveCluster;
    data: RecruitRow[];
    page: number;
    pageSize: number;
    totalCount: number;
    fileName: string;
  };
  onClick: {
    onClickUpload: () => void;
    onChangeFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onClickTab: (label: number) => void;
    onClickPage: (page: number) => void;
  };
}

const recruitTypeLabel: Record<string, string> = {
  model: "모델",
  beauty: "뷰티",
  photo: "포토",
};

const typeLabel: Record<string, string> = {
  model: "모델",
  beauty: "뷰티",
  photo: "포토",
};

function formatNumber(value: number | null | undefined) {
  if (typeof value !== "number" || Number.isNaN(value)) return "-";
  return value.toLocaleString();
}

function formatScore(value: number | null | undefined) {
  if (typeof value !== "number" || Number.isNaN(value)) return "-";
  return value.toFixed(3);
}

function formatPaymentType(value: string | number | null) {
  if (value === null || value === undefined || value === "") return "-";

  const payment = Number(value);
  if (payment === -2) return "상호무페이";
  if (payment === -3) return "협찬";

  return "페이";
}

function getTopRatios(activeCluster: ActiveCluster) {
  const ratios = activeCluster?.traits?.attribute_value_ratios;
  if (!ratios) return [];

  return Object.entries(ratios).map(([name, values]) => {
    const top = Object.entries(values).sort((a, b) => b[1] - a[1])[0];
    return {
      name,
      value: top?.[0] ?? "-",
      ratio: typeof top?.[1] === "number" ? `${Math.round(top[1] * 100)}%` : "-",
    };
  });
}

export default function RecruitAiView({ state, onClick }: Props) {
  const dominantValues = state.activeCluster?.traits?.dominant_attribute_values ?? {};
  const topRatios = getTopRatios(state.activeCluster);

  return (
    <>
      <input
        id="recruit-ai-json-input"
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={onClick.onChangeFile}
      />

      <div className="space-y-6">
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-white/5">
          <div className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                Recruit AI
              </h2>

              {state.fileName ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  업로드 파일: {state.fileName}
                </p>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  세그먼트된 recruit json 파일을 업로드해주세요.
                </p>
              )}

              {state.metadata && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <Badge color="primary" variant="light" size="sm">
                    {recruitTypeLabel[state.metadata.recruitType] ?? state.metadata.recruitType}
                  </Badge>
                  <Badge color="light" variant="light" size="sm">
                    k {formatNumber(state.metadata.k)}
                  </Badge>
                  <Badge color="light" variant="light" size="sm">
                    silhouette {formatScore(state.metadata.silhouetteScore)}
                  </Badge>
                  <Badge color="light" variant="light" size="sm">
                    클러스터 {formatNumber(state.metadata.clusterCount)}개
                  </Badge>
                  <Badge color="light" variant="light" size="sm">
                    공고 {formatNumber(state.metadata.totalPosts)}개
                  </Badge>
                </div>
              )}
            </div>

            <button
              onClick={onClick.onClickUpload}
              className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
            >
              JSON 업로드
            </button>
          </div>

          {state.errorMessage && (
            <div className="border-t border-gray-100 px-6 py-4 text-sm text-red-500 dark:border-white/10">
              {state.errorMessage}
            </div>
          )}
        </div>

        {state.clusterTabs.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-white/5">
            <div className="flex flex-wrap gap-2 p-4">
              {state.clusterTabs.map((tab) => {
                const isActive = state.activeClusterLabel === tab.label;

                return (
                  <button
                    key={tab.label}
                    onClick={() => onClick.onClickTab(tab.label)}
                    className={clsx(
                      "rounded-lg px-4 py-2 text-sm font-medium transition",
                      isActive
                        ? "bg-brand-500 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                    )}
                  >
                    Cluster {tab.label} ({tab.count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {state.activeCluster && (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-white/5">
            <div className="border-b border-gray-100 px-6 py-4 dark:border-white/10">
              <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">
                Cluster {state.activeClusterLabel} 세그먼트 요약
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                JSON 기준 공고 {state.activeCluster.postCount.toLocaleString()}개
                {state.activeCluster.traits?.size_in_clustering_profile
                  ? ` · 프로필 ${state.activeCluster.traits.size_in_clustering_profile.toLocaleString()}개`
                  : ""}
              </p>
            </div>

            <div className="grid gap-4 p-6 lg:grid-cols-2">
              <div className="space-y-3">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  대표 속성
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(dominantValues).length === 0 ? (
                    <span className="text-sm text-gray-500 dark:text-gray-400">-</span>
                  ) : (
                    Object.entries(dominantValues).map(([key, value]) => (
                      <span
                        key={key}
                        className="rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                      >
                        {key}: {value}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  주요 비율
                </p>
                <div className="flex flex-wrap gap-2">
                  {topRatios.length === 0 ? (
                    <span className="text-sm text-gray-500 dark:text-gray-400">-</span>
                  ) : (
                    topRatios.map((item) => (
                      <span
                        key={item.name}
                        className="rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                      >
                        {item.name}: {item.value} {item.ratio}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-white/5">
          {state.loading ? (
            <div className="flex min-h-[240px] items-center justify-center p-6 text-sm text-gray-500 dark:text-gray-400">
              불러오는 중...
            </div>
          ) : state.data.length === 0 ? (
            <div className="flex min-h-[240px] items-center justify-center p-6 text-sm text-gray-500 dark:text-gray-400">
              표시할 데이터가 없습니다.
            </div>
          ) : (
            <div className="max-w-full overflow-x-auto">
              <table className="w-full min-w-[980px] table-auto">
                <thead className="border-b border-t border-gray-100 bg-gray-50 dark:border-white/10 dark:bg-gray-800">
                  <tr>
                    <th className="px-5 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-100">
                      Recruit ID
                    </th>
                    <th className="px-5 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-100">
                      제목
                    </th>
                    <th className="px-5 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-100">
                      페이구분
                    </th>
                    <th className="px-5 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-100">
                      공고 타입
                    </th>
                    <th className="px-5 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-100">
                      유저 타입
                    </th>
                    <th className="px-5 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-100">
                      세그먼트 원문
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-white/10">
                  {state.data.map((row) => (
                    <tr key={row.recruitId}>
                      <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-gray-700 dark:text-gray-100">
                        {row.recruitId}
                      </td>
                      <td className="max-w-[280px] px-5 py-4 text-sm text-gray-700 dark:text-gray-100">
                        <span className="line-clamp-2">{row.title || "-"}</span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-700 dark:text-gray-100">
                        {formatPaymentType(row.payment)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-700 dark:text-gray-100">
                        {typeLabel[row.type] ?? row.type ?? "-"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-700 dark:text-gray-100">
                        {typeLabel[row.userType] ?? row.userType ?? "-"}
                      </td>
                      <td className="max-w-[420px] px-5 py-4 text-sm text-gray-500 dark:text-gray-400">
                        <span className="line-clamp-2">{row.text || "-"}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="h-px w-full bg-gray-100 dark:bg-white/10" />

          <div className="p-4">
            <PagerView
              page={state.page}
              totalCount={state.totalCount}
              pageSize={state.pageSize}
              onClickPage={onClick.onClickPage}
            />
          </div>
        </div>
      </div>
    </>
  );
}
