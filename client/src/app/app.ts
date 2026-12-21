import { HttpClient } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Note {
  id: number;
  text: string;
  createdAt: string;
}

@Component({
  imports: [FormsModule, DatePipe],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly notes = signal<Note[]>([]);
  protected text = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.http.get<Note[]>('/api/notes').subscribe((notes) => this.notes.set(notes));
  }

  protected add(): void {
    const text = this.text.trim();
    if (!text) {
      return;
    }
    this.http.post<Note>('/api/notes', { text }).subscribe(() => {
      this.text = '';
      this.load();
    });
  }

  protected remove(id: number): void {
    this.http.delete('/api/notes/' + id).subscribe(() => this.load());
  }
}
