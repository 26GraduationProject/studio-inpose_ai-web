import { useEffect, useMemo, useRef, useState } from "react";
import FeedAiView from "./FeedAiView";
import GetFeedClusterAPI from "../../api/list/GetFeedClusterAPI";
import ThumbnailManager from "../../utils/ThumbnailManager";

type ClusterJsonResult = {
  feed_id: number;
  cluster_label: number;
  sample_index: number;
  filename: string;
};

type ClusterJsonData = {
  metadata: {
    total_samples: number;
    num_clusters: number;
    noise_count: number;
    algorithm: string;
    params?: Record<string, any>;
    timestamp?: string;
  };
  results: ClusterJsonResult[];
};

type ClusterMapItem = {
  label: number;
  items: ClusterJsonResult[];
  feedIds: number[];
  orderMap: Map<number, number>;
};

const PAGE_SIZE = 100;

export default function FeedAIViewController() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fileName, setFileName] = useState("");

  const [metadata, setMetadata] = useState<ClusterJsonData["metadata"] | null>(null);
  const [clusterMap, setClusterMap] = useState<Map<number, ClusterMapItem>>(new Map());

  const [activeClusterLabel, setActiveClusterLabel] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [data, setData] = useState<any[]>([]);

  const clusterTabs = useMemo(() => {
    return Array.from(clusterMap.values())
      .sort((a, b) => a.label - b.label)
      .map((item) => ({
        label: item.label,
        count: item.feedIds.length,
      }));
  }, [clusterMap]);

  const totalCount = useMemo(() => {
    if (activeClusterLabel == null) return 0;
    return clusterMap.get(activeClusterLabel)?.feedIds.length ?? 0;
  }, [activeClusterLabel, clusterMap]);

  useEffect(() => {
    if (activeClusterLabel == null) return;
    loadClusterPage(activeClusterLabel, 0);
  }, [activeClusterLabel]);

  function onClickUpload() {
    const el = document.getElementById("feed-ai-json-input") as HTMLInputElement | null;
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
      const json = JSON.parse(text) as ClusterJsonData;

      if (!json?.results || !Array.isArray(json.results)) {
        throw new Error("올바른 json 형식이 아닙니다.");
      }

      const groupedMap = buildClusterMap(json.results);

      setMetadata(json.metadata ?? null);
      setClusterMap(groupedMap);

      const firstLabel =
        Array.from(groupedMap.keys()).sort((a, b) => a - b)[0] ?? null;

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

  function buildClusterMap(results: ClusterJsonResult[]) {
    const map = new Map<number, ClusterMapItem>();

    for (const row of results) {
      if (!map.has(row.cluster_label)) {
        map.set(row.cluster_label, {
          label: row.cluster_label,
          items: [],
          feedIds: [],
          orderMap: new Map<number, number>(),
        });
      }

      map.get(row.cluster_label)!.items.push(row);
    }

    for (const [, cluster] of map) {
      cluster.items.sort((a, b) => a.sample_index - b.sample_index);

      const dedupFeedIds: number[] = [];
      const seen = new Set<number>();

      for (const item of cluster.items) {
        if (!seen.has(item.feed_id)) {
          seen.add(item.feed_id);
          dedupFeedIds.push(item.feed_id);
        }
      }

      cluster.feedIds = dedupFeedIds;
      cluster.orderMap = new Map(
        dedupFeedIds.map((feedId, index) => [feedId, index])
      );
    }

    return map;
  }

  function getFirstImageUrl(imageList: any): string | null {
  if (!Array.isArray(imageList) || imageList.length === 0) return null;

  const first = imageList[0];

  if (typeof first === "string") {
    return first;
  }

  if (first && typeof first === "object" && typeof first.image === "string") {
    return first.image;
  }

  return null;
}

  async function loadClusterPage(clusterLabel: number, nextPage: number) {
    const cluster = clusterMap.get(clusterLabel);
    if (!cluster) return;

    const start = nextPage * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    const pagedFeedIds = cluster.feedIds.slice(start, end);

    if (pagedFeedIds.length === 0) {
      setData([]);
      setPage(nextPage);
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      const result = await GetFeedClusterAPI(pagedFeedIds);

      if (result?.isSuccessful) {
        const list = result.data?.list ?? result.data ?? [];
        const parsed = setListData(list, clusterLabel, cluster.orderMap);
        setData(parsed);
        setPage(nextPage);
      } else {
        setErrorMessage("피드 데이터를 불러오지 못했습니다.");
      }
    } catch (error) {
      console.error(error);
      setErrorMessage("피드 데이터를 불러오는 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  function setListData(
  listData: any[],
  clusterLabel: number,
  orderMap: Map<number, number>
) {
  const result: any[] = [];

  for (let i = 0; i < listData.length; i++) {
    const feed = listData[i];
    const firstImageUrl = getFirstImageUrl(feed.image);

    if (!firstImageUrl) continue;

    result.push({
      feedId: feed.feedId,
      image: ThumbnailManager.getThumbnailImage(firstImageUrl, 1),
      clusterLabel,
      sortIndex: orderMap.get(feed.feedId) ?? 999999,
    });
  }

  result.sort((a, b) => a.sortIndex - b.sortIndex);

  return result;
}

  async function onClickTab(label: number) {
    if (label === activeClusterLabel) return;
    setActiveClusterLabel(label);
  }

  async function onClickPage(nextPage: number) {
    if (activeClusterLabel == null) return;
    await loadClusterPage(activeClusterLabel, nextPage);
  }

  function onClickImage(item: any) {
    window.open(`/feed/detail/${item.feedId}`, "_blank", "noopener,noreferrer");
  }

  return (
    <FeedAiView
      state={{
        loading,
        errorMessage,
        metadata,
        clusterTabs,
        activeClusterLabel,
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
        onClickImage,
      }}
    />
  );
}