import { makeAutoObservable } from 'mobx';

class NavigationStore {
  selectedPostId: string | null = null;

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  openPost(postId: string) {
    this.selectedPostId = postId;
  }

  closePost() {
    this.selectedPostId = null;
  }
}

export const navigationStore = new NavigationStore();
