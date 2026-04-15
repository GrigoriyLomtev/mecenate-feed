import { makeAutoObservable } from 'mobx';

class FeedUiStore {
  expandedPreviewIds = new Set<string>();

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  isPreviewExpanded(postId: string) {
    return this.expandedPreviewIds.has(postId);
  }

  expandPreview(postId: string) {
    this.expandedPreviewIds.add(postId);
  }
}

export const feedUiStore = new FeedUiStore();
