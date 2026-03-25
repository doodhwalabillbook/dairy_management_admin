@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent {

  stats$ = this.adminService.getDashboardStats();

  constructor(private adminService: AdminService) {}
}