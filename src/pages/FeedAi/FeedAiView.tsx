import Badge from "../../components/ui/badge/Badge";
import PagerView from "../../components/PagerView";
import clsx from "clsx";

type FeedImageItem = {
  feedId: number;
  image: string;
  clusterLabel: number;
};

type ClusterTabItem = {
  label: number;
  count: number;
};

interface Props {
  state: {
    loading: boolean;
    errorMessage: string;
    metadata: any | null;
    clusterTabs: ClusterTabItem[];
    activeClusterLabel: number | null;
    data: FeedImageItem[];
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
    onClickImage: (item: FeedImageItem) => void;
  };
}

export default function FeedAiView({ state, onClick }: Props) {
  return (
    <>
      <input
        id="feed-ai-json-input"
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={onClick.onChangeFile}
      />

      <div className="space-y-6">
        {/* 상단 업로드/메타 영역 */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-white/5">
          <div className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                Feed AI
              </h2>

              {state.fileName ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  업로드 파일: {state.fileName}
                </p>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  클러스터링 결과 json 파일을 업로드해주세요.
                </p>
              )}

              {state.metadata && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <Badge color="primary" variant="light" size="sm">
                    {state.metadata.algorithm}
                  </Badge>
                  <Badge color="light" variant="light" size="sm">
                    샘플 {state.metadata.total_samples?.toLocaleString?.() ?? 0}개
                  </Badge>
                  <Badge color="light" variant="light" size="sm">
                    클러스터 {state.metadata.num_clusters}개
                  </Badge>
                  <Badge color="light" variant="light" size="sm">
                    노이즈 {state.metadata.noise_count ?? 0}개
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

        {/* 클러스터 탭 */}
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

        {/* 이미지 그리드 */}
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
            <div className="grid gap-3 p-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {state.data.map((it) => (
                <div
                  key={`${it.clusterLabel}_${it.feedId}`}
                  className="relative w-full overflow-hidden rounded-lg aspect-square"
                >
                  <img
                    src={it.image}
                    alt=""
                    className="absolute inset-0 h-full w-full cursor-pointer object-cover"
                    loading="lazy"
                    onClick={() => onClick.onClickImage(it)}
                  />
                </div>
              ))}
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