@Component({
  selector: 'app-vendor-list',
  templateUrl: './vendor-list.component.html'
})
export class VendorListComponent {

  vendors$!: Observable<any[]>;
  filter = 'All';
  search = '';

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.vendors$ = this.adminService.getVendors();
  }
}