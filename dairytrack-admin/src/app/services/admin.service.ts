@Injectable({ providedIn: 'root' })
export class AdminService {

  constructor(private firestore: AngularFirestore) {}

  getVendors() {
    return this.firestore.collection('vendors').valueChanges({ idField: 'id' });
  }

  getVendor(id: string) {
    return this.firestore.doc(`vendors/${id}`).valueChanges();
  }

  getDashboardStats() {
    return this.firestore.collection('analytics')
      .doc('adminStats')
      .valueChanges();
  }
}