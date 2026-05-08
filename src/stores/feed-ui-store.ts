import { makeAutoObservable } from 'mobx';

import { FeedTierFilter } from '../features/feed/types';

class FeedUiStore {
  expandedPreviewIds = new Set<string>();
  tierFilter: FeedTierFilter = 'all';

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  setTierFilter(tierFilter: FeedTierFilter) {
    this.tierFilter = tierFilter;
  }

  isPreviewExpanded(postId: string) {
    return this.expandedPreviewIds.has(postId);
  }

  expandPreview(postId: string) {
    this.expandedPreviewIds.add(postId);
  }
}

export const feedUiStore = new FeedUiStore();
