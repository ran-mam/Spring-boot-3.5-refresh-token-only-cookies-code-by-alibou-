import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private API = 'http://localhost:8080/api/v1/admin';

  constructor(
    private http: HttpClient
  ) { }

  get(): Observable<any> {
    return this.http.get<any>(`${this.API}/get`, { withCredentials : true});
  }

  post(req: any) {
    return this.http.post<any>(`${this.API}/post`, req);
  }

  put(id: number, req: any) {
    return this.http.get<any>(`${this.API}/put/${id}`, req);
  }

  delete(id: number) {
    return this.http.get<any>(`${this.API}/delete/${id}`);
  }
}
