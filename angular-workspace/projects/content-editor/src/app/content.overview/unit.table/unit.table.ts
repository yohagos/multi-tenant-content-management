import {
  Component,
  computed,
  inject,
  signal,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { UnitService, UnitList, Unit } from 'shared-data-access';
import { SnackbarService } from 'shared-ui';

@Component({
  selector: 'app-unit-table',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSortModule,
    MatTableModule,
  ],
  templateUrl: './unit.table.html',
  styleUrl: './unit.table.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class UnitTable {
  private readonly unitService = inject(UnitService)
  private readonly snackbarService = inject(SnackbarService)

  readonly units = signal<UnitList>({
    data: [],
    total: 0,
    limit: 20,
    offset: 0,
  });

  private readonly router = inject(Router)

  readonly unitFilter = signal('');

  readonly filteredUnits = computed(() => {
    const value = this.unitFilter().toLowerCase();
    let list = this.units();

    if (list.data === null) {
      list.data = [];
    }

    return {
      ...list,
      data: list.data.filter((u) => u.title.toLowerCase().includes(value)),
    };
  });

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  isLoadingResults = signal(true);

  displayColumnsUnit = [
    'unit_number',
    'title',
    'floor',
    'rooms',
    'living_area_sqm',
    'cold_rent',
    'warm_rent',
    'status',
    'deposit',
    'options',
  ];

  ngOnInit(): void {
    this.loadUnits()
  }

  private loadUnits() {
    forkJoin({
      units: this.unitService.list(),
    }).subscribe(({ units }) => {
      this.isLoadingResults.set(false);
      this.units.set(units);
    });
  }

  applyUnitFilter(event: Event) {
    this.unitFilter.set((event.target as HTMLInputElement).value);
  }

  editUnit(unit: Unit) {
    this.router.navigate(['content-editor/unit/edit'], {
      state: {unit},
    })
  }

  deleteBuilding(unit: Unit) {
    // console.log('Delete Unit => ', JSON.stringify(unit))
    if (unit !== null && unit.id !== undefined) {
      this.unitService.delete(unit.id).subscribe({
        next: () => {
          this.loadUnits()
        },
        error: (err) => {
          this.snackbarService.errorSnackBar("Internal error. Please try again.")
        }
      })
    }
  }
}
