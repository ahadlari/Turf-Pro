const { admin } = require('../config');

const getFirestore = () => {
  return admin.firestore();
};

const getAuth = () => {
  return admin.auth();
};

const getStorage = () => {
  return admin.storage();
};

const FieldValue = admin.firestore.FieldValue;
const Timestamp = admin.firestore.Timestamp;

class FirestoreRepository {
  constructor(collectionName) {
    this.collectionName = collectionName;
  }

  get collection() {
    return getFirestore().collection(this.collectionName);
  }

  async create(data) {
    const docRef = this.collection.doc();
    const now = Timestamp.now();
    const document = {
      id: docRef.id,
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    await docRef.set(document);
    return document;
  }

  async createWithId(id, data) {
    const docRef = this.collection.doc(id);
    const now = Timestamp.now();
    const document = {
      id,
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    await docRef.set(document);
    return document;
  }

  async findById(id) {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) {
      return null;
    }
    return { id: doc.id, ...doc.data() };
  }

  async findOne(field, operator, value) {
    const snapshot = await this.collection
      .where(field, operator, value)
      .limit(1)
      .get();
    if (snapshot.empty) {
      return null;
    }
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  }

  async findMany(conditions = [], options = {}) {
    let query = this.collection;

    for (const condition of conditions) {
      if (Array.isArray(condition)) {
        query = query.where(condition[0], condition[1], condition[2]);
      } else {
        query = query.where(condition.field, condition.operator, condition.value);
      }
    }

    if (options.orderBy) {
      query = query.orderBy(
        options.orderBy.field,
        options.orderBy.direction || 'asc'
      );
    }

    if (options.limit) {
      query = query.limit(options.limit);
    }

    if (options.startAfter) {
      query = query.startAfter(options.startAfter);
    }

    const snapshot = await query.get();
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  }

  async update(id, data) {
    const docRef = this.collection.doc(id);
    const updateData = {
      ...data,
      updatedAt: Timestamp.now(),
    };
    await docRef.update(updateData);
    return this.findById(id);
  }

  async delete(id) {
    await this.collection.doc(id).delete();
    return { id, deleted: true };
  }

  async softDelete(id, deletedBy) {
    return this.update(id, {
      status: 'Archived',
      deletedAt: Timestamp.now(),
      deletedBy,
    });
  }

  async exists(id) {
    const doc = await this.collection.doc(id).get();
    return doc.exists;
  }

  async count(conditions = []) {
    let query = this.collection;
    for (const condition of conditions) {
      query = query.where(condition.field, condition.operator, condition.value);
    }
    const snapshot = await query.count().get();
    return snapshot.data().count;
  }

  async runTransaction(updateFunction) {
    return getFirestore().runTransaction(updateFunction);
  }

  async batchWrite(operations) {
    const batch = getFirestore().batch();
    for (const op of operations) {
      const docRef = this.collection.doc(op.id);
      switch (op.type) {
        case 'set':
          batch.set(docRef, {
            ...op.data,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now(),
          });
          break;
        case 'update':
          batch.update(docRef, {
            ...op.data,
            updatedAt: Timestamp.now(),
          });
          break;
        case 'delete':
          batch.delete(docRef);
          break;
      }
    }
    await batch.commit();
  }
}

module.exports = {
  getFirestore,
  getAuth,
  getStorage,
  FieldValue,
  Timestamp,
  FirestoreRepository,
};
