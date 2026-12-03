import { Component, ChangeDetectionStrategy, input, signal, OnInit, inject, AfterViewInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTabGroup, MatTab } from "@angular/material/tabs";
import { Router } from '@angular/router';
import { Building, BuildingStatus } from 'shared-data-access';

@Component({
  selector: 'app-edit-building',
  imports: [
    MatCardModule,
    MatButtonModule,

    MatTab,
    MatTabGroup,
  ],
  templateUrl: './edit.building.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './edit.building.scss',
  standalone: true,
})
export class EditBuilding implements OnInit, AfterViewInit {
  building = signal<Building | null>(null)
  private router = inject(Router)
  private _fb = inject(FormBuilder)

  readonly buildingStatus = signal<BuildingStatus[]>(['draft', 'published', 'archived']);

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

  ngOnInit() {
    const building = history.state.building as Building

    if (building === null || building === undefined) {
      this.router.navigate(['content-editor/overview'])
    }

    if (building) {
      this.building.set(building)
    }
  }

  ngAfterViewInit(): void {
    this.transformData()
  }

  private transformData() {
    if (this.building() === null) {
      return
    }

    this.firstForm.controls.name.setValue(this.building()!.name)
    this.firstForm.controls.description.setValue(this.building()!.description)
    this.firstForm.controls.year_built.setValue(this.building()!.year_built.toString())
    this.firstForm.controls.total_floors.setValue(this.building()!.total_floors.toString())
    this.firstForm.controls.total_units.setValue(this.building()!.total_units.toString())
    this.firstForm.controls.status.setValue(this.building()!.status)
    this.firstForm.controls.published.setValue(this.building()!.published)

    this.secondForm.controls.street.setValue(this.building()!.street)
    this.secondForm.controls.house_number.setValue(this.building()!.house_number)
    this.secondForm.controls.postal_code.setValue(this.building()!.postal_code)
    this.secondForm.controls.city.setValue(this.building()!.city)
    this.secondForm.controls.country.setValue(this.building()!.country)
    this.secondForm.controls.latitude.setValue(this.building()!.latitude!.toString())
    this.secondForm.controls.longitude.setValue(this.building()!.longitude!.toString())
  }
}
