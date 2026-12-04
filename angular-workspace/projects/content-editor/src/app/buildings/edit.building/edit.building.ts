import { Component, ChangeDetectionStrategy, input, signal, OnInit, inject, AfterViewInit, effect } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { MatTabGroup, MatTab } from "@angular/material/tabs";
import { Router } from '@angular/router';
import { Building, BuildingStatus } from 'shared-data-access';

@Component({
  selector: 'app-edit-building',
  imports: [
    MatCardModule,
    MatButtonModule,
    MatFormField,
    MatInput,
    MatLabel,
    MatOption,
    MatSelect,
    MatTab,
    MatTabGroup,

    FormsModule,
    ReactiveFormsModule,
  ],
  templateUrl: './edit.building.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './edit.building.scss',
  standalone: true,
})
export class EditBuilding implements OnInit {
  building = signal<Building | null>(null)
  private router = inject(Router)
  private _fb = inject(FormBuilder)

  readonly buildingStatus = signal<BuildingStatus[]>(['draft', 'published', 'archived']);

  readonly isReadOnly = signal<boolean>(true)

  readonly publishedDateSignal = signal<Date>;

  firstForm = this._fb.group({
    name: ['', Validators.required],
    year_built: ['', Validators.required],
    total_floors: ['', Validators.required],
    total_units: ['', Validators.required],
    description: [''],
    status: this._fb.control<BuildingStatus | null>(null, Validators.required),
    published: [false, Validators.required],
  })
  secondForm = this._fb.group({
    street: ['', Validators.required],
    house_number: ['', Validators.required],
    postal_code: ['', Validators.required],
    city: ['', Validators.required],
    country: ['', Validators.required],
    latitude: [''],
    longitude: [''],
  })

  constructor() {
    effect(() => {
      const disabled = this.isReadOnly()

      if (disabled) {
        this.firstForm.disable()
        this.secondForm.disable()
      } else {
        this.firstForm.enable()
        this.secondForm.enable()
      }

      const building = this.building()

      if (!building) {
        return
      }

      this.firstForm.patchValue({
        name: building.name,
        description: building.description,
        year_built: building.year_built.toString(),
        total_floors: building.total_floors.toString(),
        total_units: building.total_units.toString(),
        status: building.status,
        published: building.published,
      })

      this.secondForm.patchValue({
        street: building.street,
        house_number: building.house_number,
        postal_code: building.postal_code,
        city: building.city,
        country: building.country,
        latitude: building.latitude?.toString() ?? '',
        longitude: building.longitude?.toString() ?? '',
      })
    })
  }

  ngOnInit() {
    const building = history.state.building as Building

    if (building === null || building === undefined) {
      this.router.navigate(['content-editor/overview'])
    }

    if (building) {
      this.building.set(building)
    }
  }

  setEditMode() {
    this.isReadOnly.set(!this.isReadOnly())
  }

}
