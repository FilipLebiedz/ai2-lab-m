import {Component, OnInit} from '@angular/core';
import { Task } from "../task";
import {Tasks as TasksService} from '../tasks';
import {FormsModule} from '@angular/forms';
import {forkJoin, Observable} from 'rxjs';
import {MatButton} from '@angular/material/button';
import {MatCheckbox} from '@angular/material/checkbox';
import {MatFormField, MatHint, MatInput, MatLabel} from '@angular/material/input';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {provideNativeDateAdapter} from '@angular/material/core';
import {MatCard, MatCardActions, MatCardHeader, MatCardSubtitle, MatCardTitle} from '@angular/material/card';
import {DatePipe} from '@angular/common';

@Component({
  selector: 'app-tasks',
  providers: [provideNativeDateAdapter()],
  imports: [
    FormsModule,
    MatButton,
    MatCheckbox,
    MatFormField,
    MatLabel,
    MatInput,
    MatHint,
    FormsModule,
    MatDatepickerModule,
    MatCard,
    MatCardHeader,
    MatCardSubtitle,
    MatCardActions,
    MatCardTitle,
    DatePipe
  ],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {
  tasks: Task[] = [];
  newTask: Task = {};
  isProcessing = false;
  constructor(private tasksService: TasksService) {
  }

  ngOnInit(): void {
    this.tasksService.index(false).subscribe(tasks => this.tasks = tasks);
  }
  addTask(): void {
    if (this.newTask.title === undefined) {
      return;
    }

    this.newTask.completed = false;
    this.newTask.archived = false;

    this.tasks.unshift(this.newTask);

    this.tasksService.post(this.newTask).subscribe((task: Task) => {
      this.newTask = {};
      this.ngOnInit();
    });
  }
  handleChange(task: Task): void {
    this.tasksService.put(task).subscribe({
      error: (err) => {
        alert(err);
        this.ngOnInit();
      }
    });
  }

  canAddTask(): boolean  {
    return this.newTask.title !== "" ;
  }

  canArchiveCompleted(): boolean {
    return this.tasks.some(task => task.completed)
  }

  archiveCompleted(): void {
    const observables: Observable<any>[] = [];
    for (const task of this.tasks) {
      if (!task.completed) {
        continue;
      }

      task.archived = true;
      observables.push(this.tasksService.put(task));
    }

    forkJoin(observables).subscribe(() => {
      this.ngOnInit();
    });
  }
}
