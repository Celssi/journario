import { makeAutoObservable } from 'mobx';

class UIStoreClass {
  loading: { [key: string]: boolean } = {};
  errors: { [key: string]: string } = {};

  constructor() {
    makeAutoObservable(this);
  }

  setLoading(key: string, isLoading: boolean) {
    this.loading[key] = isLoading;
  }

  isLoading(key: string): boolean {
    return this.loading[key] || false;
  }
}

const UIStore = new UIStoreClass();
export default UIStore;
