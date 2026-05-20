import { useEffect, useMemo, useState } from "react";
import RecruitAiView from "./RecruitAiView";
import GetRecruitClusterAPI from "../../api/list/GetRecruitClusterAPI";

type RecruitSegmentPost = {
  recruitId: number;
  text?: string;
};

type RecruitSegmentCluster = {
  cluster_id: number;
  segment_traits?: {
    size_in_clustering_profile?: number;
    dominant_attribute_values?: Record<string, string>;
    attribute_value_ratios?: Record<string, Record<string, number>>;
  };
  post_count?: number;
  posts: RecruitSegmentPost[];
};

type RecruitSegmentJsonData = {
  recruit_type?: string;
  file_stem?: string;
  source_dataset_csv?: string;
  source_profiles_json?: string;
  k?: number;
  silhouette_score?: number;
  clusters: RecruitSegmentCluster[];
};

type ClusterMapItem = {
  label: number;
  posts: RecruitSegmentPost[];
  recruitIds: number[];
  orderMap: Map<number, number>;
  textMap: Map<number, string>;
  traits: RecruitSegmentCluster["segment_traits"] | null;
  postCount: number;
};

type RecruitAiMetadata = {
  recruitType: string;
  fileStem: string;
  k: number | null;
  silhouetteScore: number | null;
  clusterCount: number;
  totalPosts: number;
};

const PAGE_SIZE = 100;

export default function RecruitAiViewController() {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fileName, setFileName] = useState("");

  const [metadata, setMetadata] = useState<RecruitAiMetadata | null>(null);
  const [clusterMap, setClusterMap] = useState<Map<number, ClusterMapItem>>(new Map());

  const [activeClusterLabel, setActiveClusterLabel] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [data, setData] = useState<any[]>([]);

  const clusterTabs = useMemo(() => {
    return Array.from(clusterMap.values())
      .sort((a, b) => a.label - b.label)
      .map((item) => ({
        label: item.label,
        count: item.recruitIds.length,
      }));
  }, [clusterMap]);

  const activeCluster = useMemo(() => {
    if (activeClusterLabel == null) return null;
    return clusterMap.get(activeClusterLabel) ?? null;
  }, [activeClusterLabel, clusterMap]);

  const totalCount = activeCluster?.recruitIds.length ?? 0;

  useEffect(() => {
    if (activeClusterLabel == null) return;
    loadClusterPage(activeClusterLabel, 0);
  }, [activeClusterLabel, clusterMap]);

  function onClickUpload() {
    const el = document.getElementById("recruit-ai-json-input") as HTMLInputElement | null;
    el?.click();
  }

  async function onChangeFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      setErrorMessage("");
      setFileName(file.name);

      const text = await file.text();
      const json = JSON.parse(text) as RecruitSegmentJsonData;

      if (!json?.clusters || !Array.isArray(json.clusters)) {
        throw new Error("올바른 recruit segment json 형식이 아닙니다.");
      }

      const groupedMap = buildClusterMap(json.clusters);
      const firstLabel =
        Array.from(groupedMap.keys()).sort((a, b) => a - b)[0] ?? null;

      setMetadata({
        recruitType: json.recruit_type ?? "-",
        fileStem: json.file_stem ?? "-",
        k: typeof json.k === "number" ? json.k : null,
        silhouetteScore:
          typeof json.silhouette_score === "number" ? json.silhouette_score : null,
        clusterCount: json.clusters.length,
        totalPosts: json.clusters.reduce(
          (sum, cluster) => sum + (cluster.post_count ?? cluster.posts?.length ?? 0),
          0
        ),
      });
      setClusterMap(groupedMap);
      setActiveClusterLabel(firstLabel);
      setPage(0);
      setData([]);

      if (firstLabel == null) {
        setErrorMessage("클러스터 데이터가 없습니다.");
      }
    } catch (error: any) {
      console.error(error);
      setMetadata(null);
      setClusterMap(new Map());
      setActiveClusterLabel(null);
      setPage(0);
      setData([]);
      setErrorMessage(error?.message ?? "json 파싱 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  }

  function buildClusterMap(clusters: RecruitSegmentCluster[]) {
    const map = new Map<number, ClusterMapItem>();

    clusters.forEach((cluster, clusterIndex) => {
      const label =
        typeof cluster.cluster_id === "number" ? cluster.cluster_id : clusterIndex;

      const normalizedPosts = Array.isArray(cluster.posts)
        ? cluster.posts
            .map((post) => ({
              recruitId: Number(post.recruitId),
              text: post.text ?? "",
            }))
            .filter((post) => Number.isFinite(post.recruitId))
        : [];

      const recruitIds: number[] = [];
      const seen = new Set<number>();
      const textMap = new Map<number, string>();

      for (const post of normalizedPosts) {
        if (!textMap.has(post.recruitId)) {
          textMap.set(post.recruitId, post.text ?? "");
        }

        if (!seen.has(post.recruitId)) {
          seen.add(post.recruitId);
          recruitIds.push(post.recruitId);
        }
      }

      map.set(label, {
        label,
        posts: normalizedPosts,
        recruitIds,
        orderMap: new Map(recruitIds.map((recruitId, index) => [recruitId, index])),
        textMap,
        traits: cluster.segment_traits ?? null,
        postCount: cluster.post_count ?? normalizedPosts.length,
      });
    });

    return map;
  }

  async function loadClusterPage(clusterLabel: number, nextPage: number) {
    const cluster = clusterMap.get(clusterLabel);
    if (!cluster) return;

    const start = nextPage * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    const pagedRecruitIds = cluster.recruitIds.slice(start, end);

    if (pagedRecruitIds.length === 0) {
      setData([]);
      setPage(nextPage);
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      const result = await GetRecruitClusterAPI(pagedRecruitIds);

      if (result?.isSuccessful) {
        const list = result.data?.list ?? result.data ?? [];
        const parsed = setListData(list, cluster);
        setData(parsed);
        setPage(nextPage);
      } else {
        setErrorMessage("리크루트 데이터를 불러오지 못했습니다.");
      }
    } catch (error) {
      console.error(error);
      setErrorMessage("리크루트 데이터를 불러오는 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  function setListData(listData: any[], cluster: ClusterMapItem) {
    const result = Array.isArray(listData)
      ? listData.map((recruit) => {
          const recruitId = Number(recruit.recruitId);

          return {
            recruitId,
            title: recruit.title ?? "",
            payment: recruit.payment,
            type: recruit.type ?? "",
            userType: recruit.userType ?? "",
            text: cluster.textMap.get(recruitId) ?? "",
            sortIndex: cluster.orderMap.get(recruitId) ?? 999999,
          };
        })
      : [];

    result.sort((a, b) => a.sortIndex - b.sortIndex);

    return result;
  }

  async function onClickTab(label: number) {
    if (label === activeClusterLabel) return;
    setData([]);
    setPage(0);
    setActiveClusterLabel(label);
  }

  async function onClickPage(nextPage: number) {
    if (activeClusterLabel == null) return;
    await loadClusterPage(activeClusterLabel, nextPage);
  }

  return (
    <RecruitAiView
      state={{
        loading,
        errorMessage,
        metadata,
        clusterTabs,
        activeClusterLabel,
        activeCluster,
        data,
        page,
        pageSize: PAGE_SIZE,
        totalCount,
        fileName,
      }}
      onClick={{
        onClickUpload,
        onChangeFile,
        onClickTab,
        onClickPage,
      }}
    />
  );
}
