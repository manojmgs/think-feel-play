import type { ContentRepository } from "./content-repository";
import { createContentPlatformServices } from "./content-platform-services";

const repository: ContentRepository = {
  async getByVersionId() {
    return null;
  },
  async getLatestByRootId() {
    return null;
  },
  async find() {
    return [];
  },
  async createRootAndVersion() {
    return;
  },
  async createVersion() {
    return;
  },
  async markVersionApproved(versionId: string) {
    return;
  },
  async markVersionPublished(versionId: string) {
    return;
  },
  async markVersionRetired(versionId: string) {
    return;
  },
};

const services = createContentPlatformServices(repository);

if (services.repository !== repository) {
  throw new Error("createContentPlatformServices did not preserve repository instance");
}

if (!services.lifecycle) throw new Error("missing lifecycle");
if (!services.content) throw new Error("missing content");
if (!services.resolution) throw new Error("missing resolution");

void services;
