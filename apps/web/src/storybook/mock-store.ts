import {
  createDefaultMockStore,
  type MockAppRelease,
  type MockAppSettings,
  type MockCaregiver,
  type MockContact,
  type MockDeviceToken,
  type MockStoreData,
  type MockUser,
} from './fixtures';

function cloneStore(data: MockStoreData): MockStoreData {
  return structuredClone(data);
}

export class MockStore {
  private data: MockStoreData;

  constructor(initial?: MockStoreData) {
    this.data = cloneStore(initial ?? createDefaultMockStore());
  }

  snapshot(): MockStoreData {
    return cloneStore(this.data);
  }

  listUsers(): MockUser[] {
    return structuredClone(this.data.users);
  }

  listPendingUsers(): MockUser[] {
    return structuredClone(this.data.pendingUsers);
  }

  listDeviceTokens(): MockDeviceToken[] {
    return structuredClone(this.data.deviceTokens);
  }

  listContactsForUser(ownerId: string): MockContact[] {
    return structuredClone(this.data.contactsByOwner[ownerId] ?? []);
  }

  listCaregivers(): MockCaregiver[] {
    return structuredClone(this.data.caregivers);
  }

  getAppSettings(): MockAppSettings {
    return { ...this.data.appSettings };
  }

  listAppReleases(): MockAppRelease[] {
    return structuredClone(this.data.appReleases);
  }

  listStoreArchives(): MockAppRelease[] {
    return structuredClone(this.data.appReleases.filter((r) => r.artifactKind === 'STORE_ARCHIVE'));
  }

  listPublishedAppReleases(): MockAppRelease[] {
    return structuredClone(
      this.data.appReleases.filter((r) => r.artifactKind === 'DISTRIBUTABLE' && r.published),
    );
  }

  updateAppRelease(id: string, payload: Record<string, unknown>): MockAppRelease {
    const release = this.findAppRelease(id);
    if (payload.published !== undefined) {
      release.published = Boolean(payload.published);
      release.publishedAt = release.published ? new Date().toISOString() : null;
    }
    if (payload.storeUploadStatus !== undefined) {
      release.storeUploadStatus = String(payload.storeUploadStatus);
    }
    return { ...release };
  }

  deleteAppRelease(id: string): void {
    this.data.appReleases = this.data.appReleases.filter((r) => r.id !== id);
  }

  updateAppSettings(payload: MockAppSettings): MockAppSettings {
    this.data.appSettings = { ...this.data.appSettings, ...payload };
    return this.getAppSettings();
  }

  createUser(payload: Record<string, unknown>): MockUser {
    const user: MockUser = {
      id: `user-${Date.now()}`,
      name: String(payload.name ?? ''),
      email: String(payload.email ?? ''),
      cpf: String(payload.cpf ?? ''),
      phone: payload.phone ? String(payload.phone) : undefined,
      role: (payload.role as MockUser['role']) ?? 'TITULAR',
      accountStatus: (payload.accountStatus as MockUser['accountStatus']) ?? 'ACTIVE',
      contact: payload.contact === true || payload.role === 'CONTATO',
      service: (payload.service as MockUser['service']) ?? null,
      active: payload.active !== false,
      createdAt: new Date().toISOString(),
    };
    this.data.users.push(user);
    if (user.accountStatus === 'PENDING') {
      this.data.pendingUsers.push(user);
    }
    return { ...user };
  }

  updateUser(id: string, payload: Record<string, unknown>): MockUser {
    const user = this.findUser(id);
    Object.assign(user, payload);
    this.syncPending(user);
    return { ...user };
  }

  deleteUser(id: string): void {
    this.data.users = this.data.users.filter((u) => u.id !== id);
    this.data.pendingUsers = this.data.pendingUsers.filter((u) => u.id !== id);
    this.data.deviceTokens = this.data.deviceTokens.filter((t) => t.userId !== id);
    for (const ownerId of Object.keys(this.data.contactsByOwner)) {
      this.data.contactsByOwner[ownerId] = this.data.contactsByOwner[ownerId].filter(
        (c) => c.userId !== ownerId,
      );
    }
  }

  updateUserStatus(id: string, accountStatus: MockUser['accountStatus']): MockUser {
    const user = this.findUser(id);
    user.accountStatus = accountStatus;
    user.active = accountStatus !== 'INACTIVE';
    this.syncPending(user);
    return { ...user };
  }

  deleteDeviceToken(id: string): void {
    this.data.deviceTokens = this.data.deviceTokens.filter((t) => t.id !== id);
  }

  createContact(ownerId: string, payload: Record<string, unknown>): MockContact {
    const contact: MockContact = {
      id: `contact-${Date.now()}`,
      userId: ownerId,
      name: String(payload.name ?? ''),
      cpf: String(payload.cpf ?? ''),
      email: String(payload.email ?? ''),
      phone: String(payload.phone ?? ''),
      contactUserId: payload.contactUserId ? String(payload.contactUserId) : null,
      createdAt: new Date().toISOString(),
      contactUser: null,
    };
    if (!this.data.contactsByOwner[ownerId]) {
      this.data.contactsByOwner[ownerId] = [];
    }
    this.data.contactsByOwner[ownerId].push(contact);
    return { ...contact };
  }

  updateContact(id: string, payload: Record<string, unknown>): MockContact {
    for (const ownerId of Object.keys(this.data.contactsByOwner)) {
      const list = this.data.contactsByOwner[ownerId];
      const index = list.findIndex((c) => c.id === id);
      if (index >= 0) {
        list[index] = {
          ...list[index],
          name: payload.name !== undefined ? String(payload.name) : list[index].name,
          cpf: payload.cpf !== undefined ? String(payload.cpf) : list[index].cpf,
          email: payload.email !== undefined ? String(payload.email) : list[index].email,
          phone: payload.phone !== undefined ? String(payload.phone) : list[index].phone,
          contactUserId:
            payload.contactUserId !== undefined
              ? payload.contactUserId
                ? String(payload.contactUserId)
                : null
              : list[index].contactUserId,
        };
        return { ...list[index] };
      }
    }
    throw new Error('Contato nao encontrado');
  }

  deleteContact(id: string): void {
    for (const ownerId of Object.keys(this.data.contactsByOwner)) {
      this.data.contactsByOwner[ownerId] = this.data.contactsByOwner[ownerId].filter((c) => c.id !== id);
    }
  }

  createCaregiver(payload: Record<string, unknown>): MockCaregiver {
    const schedules = Array.isArray(payload.schedules)
      ? (payload.schedules as MockCaregiver['schedules'])
      : [];
    const healthUserIds = Array.isArray(payload.healthUserIds)
      ? (payload.healthUserIds as string[])
      : [];
    const healthUsers = healthUserIds
      .map((id) => this.data.users.find((u) => u.id === id))
      .filter((user): user is MockUser => Boolean(user))
      .map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        cpf: user.cpf,
        phone: user.phone ?? null,
        service: user.service ?? undefined,
        active: user.active,
      }));
    const caregiver: MockCaregiver = {
      id: `caregiver-${Date.now()}`,
      userId: `user-caregiver-${Date.now()}`,
      name: String(payload.name ?? ''),
      email: String(payload.email ?? ''),
      cpf: String(payload.cpf ?? ''),
      phone: payload.phone ? String(payload.phone) : null,
      active: payload.active !== false,
      userActive: true,
      accountStatus: 'ACTIVE',
      notes: payload.notes ? String(payload.notes) : null,
      healthUsers,
      schedules,
      createdAt: new Date().toISOString(),
    };
    this.data.caregivers.push(caregiver);
    return { ...caregiver };
  }

  updateCaregiver(id: string, payload: Record<string, unknown>): MockCaregiver {
    const caregiver = this.findCaregiver(id);
    if (payload.name !== undefined) caregiver.name = String(payload.name);
    if (payload.email !== undefined) caregiver.email = String(payload.email);
    if (payload.cpf !== undefined) caregiver.cpf = String(payload.cpf);
    if (payload.phone !== undefined) caregiver.phone = payload.phone ? String(payload.phone) : null;
    if (payload.notes !== undefined) caregiver.notes = payload.notes ? String(payload.notes) : null;
    if (payload.active !== undefined) caregiver.active = Boolean(payload.active);
    if (Array.isArray(payload.schedules)) {
      caregiver.schedules = payload.schedules as MockCaregiver['schedules'];
    }
    if (Array.isArray(payload.healthUserIds)) {
      caregiver.healthUsers = (payload.healthUserIds as string[])
        .map((userId) => this.data.users.find((u) => u.id === userId))
        .filter((user): user is MockUser => Boolean(user))
        .map((user) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          cpf: user.cpf,
          phone: user.phone ?? null,
          service: user.service ?? undefined,
          active: user.active,
        }));
    }
    return { ...caregiver };
  }

  deleteCaregiver(id: string): void {
    this.data.caregivers = this.data.caregivers.filter((c) => c.id !== id);
  }

  private findUser(id: string): MockUser {
    const user = this.data.users.find((u) => u.id === id);
    if (!user) throw new Error('Usuario nao encontrado');
    return user;
  }

  private findAppRelease(id: string): MockAppRelease {
    const release = this.data.appReleases.find((r) => r.id === id);
    if (!release) throw new Error('Release nao encontrada');
    return release;
  }

  private findCaregiver(id: string): MockCaregiver {
    const caregiver = this.data.caregivers.find((c) => c.id === id);
    if (!caregiver) throw new Error('Cuidador nao encontrado');
    return caregiver;
  }

  private syncPending(user: MockUser): void {
    this.data.pendingUsers = this.data.pendingUsers.filter((u) => u.id !== user.id);
    if (user.accountStatus === 'PENDING') {
      this.data.pendingUsers.push(user);
    }
  }
}
