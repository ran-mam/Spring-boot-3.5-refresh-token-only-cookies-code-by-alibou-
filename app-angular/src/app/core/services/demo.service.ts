import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DemoService {

  private API = 'http://localhost:8080/api/v1/auth';

  private http = inject(HttpClient);
}
