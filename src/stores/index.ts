import { makeAutoObservable } from 'mobx';

import AnalyticsStore from './AnalyticsStore';
import JournalStore from './JournalStore';
import TagStore from './TagStore';
import TasksStore from './TasksStore';

class RootStore {
  analyticsStore: typeof AnalyticsStore;
  journalStore: typeof JournalStore;
  tagStore: typeof TagStore;
  tasksStore: typeof TasksStore;

  constructor() {
    makeAutoObservable(this);
    this.analyticsStore = AnalyticsStore;
    this.journalStore = JournalStore;
    this.tagStore = TagStore;
    this.tasksStore = TasksStore;
  }
}

const rootStore = new RootStore();

export { rootStore, AnalyticsStore, JournalStore, TagStore, TasksStore };
