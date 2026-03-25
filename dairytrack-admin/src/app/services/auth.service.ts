@Injectable({ providedIn: 'root' })
export class AuthService {

  user$!: Observable<any>;

  constructor(private afAuth: AngularFireAuth,
              private firestore: AngularFirestore) {

    this.user$ = this.afAuth.authState.pipe(
      switchMap(user => {
        if (!user) return of(null);

        return this.firestore
          .doc(`users/${user.uid}`)
          .valueChanges();
      })
    );
  }
}