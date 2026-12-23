import { Component, ChangeDetectionStrategy, OnInit, signal, inject, DestroyRef, effect } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardActions, MatCardContent, MatCardHeader } from '@angular/material/card';
import { MatOption } from '@angular/material/core';
import { MatFormField, MatInput, MatLabel } from '@angular/material/input';
import { MatSelect } from '@angular/material/select';
import { Router } from '@angular/router';
import { Building, BuildingList, BuildingService, Unit, UnitService, UnitStatus } from 'shared-data-access';
import { SnackbarService } from 'shared-ui';

@Component({
  selector: 'app-edit.unit',
  imports: [
    MatCard,
    MatCardActions,
    MatCardContent,
    MatCardHeader,
    MatButton,
    MatInput,
    MatFormField,
    MatLabel,
    MatOption,
    MatSelect,

    FormsModule,
    ReactiveFormsModule,
  ],
  templateUrl: './edit.unit.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './edit.unit.scss',
  standalone: true,
})
export class EditUnit implements OnInit {
  unit = signal<Unit | null>(null)
  private readonly unitService = inject(UnitService)
  private readonly snackbarService = inject(SnackbarService)
  private router = inject(Router)
  private _fb = inject(FormBuilder)
  private destroyRef = inject(DestroyRef)

  readonly isReadOnly = signal<boolean>(true)
  readonly hasChanges = signal<boolean>(false)

  readonly buildingService = inject(BuildingService)
  readonly buildingList = signal<Building[]>([])
  readonly chosenBuilding = signal<string | null>(null)

  unitStatus = signal<UnitStatus[]>([
    'draft' , 'available', 'reserved' , 'rented' , 'archived'
  ])

  unitForm = this._fb.group({
    unit_number: ['', Validators.required],
    floor: [''],
    rooms: [''],
    bedrooms: [''],
    bathrooms: [''],
    living_area_sqm: [''],
    total_area_sqm: [''],
    balcony_area_sqm: [''],
    ceiling_height_m: [''],
    cold_rent: [''],
    warm_rent: [''],
    deposit: [''],
    available_from: [''],
    status: this._fb.control<UnitStatus | null>(null),
    published: [false],
    title: [''],
    description: [''],
  })

  initForm = this._fb.group({
    unit_number: ['', Validators.required],
    floor: [''],
    rooms: [''],
    bedrooms: [''],
    bathrooms: [''],
    living_area_sqm: [''],
    total_area_sqm: [''],
    balcony_area_sqm: [''],
    ceiling_height_m: [''],
    cold_rent: [''],
    warm_rent: [''],
    deposit: [''],
    available_from: [''],
    status: this._fb.control<UnitStatus | null>(null),
    published: [false],
    title: [''],
    description: [''],
  })

  constructor() {
    effect(() => {
      const disabled = this.isReadOnly()

      if (disabled) {
        this.unitForm.disable()
      } else {
        this.unitForm.enable()
      }

      const unit = this.unit()

      if (!unit) {
        return
      }

      if (unit.building_id !== null && unit.building_id !== undefined) {
        this.chosenBuilding.set(unit.building_id)
      }

      this.unitForm.patchValue({
        unit_number: unit.unit_number.toString(),
        floor: unit.floor.toString(),
        rooms: unit.rooms.toString(),
        bedrooms: unit.bedrooms.toString(),
        bathrooms: unit.bathrooms.toString(),
        living_area_sqm: unit.living_area_sqm.toString(),
        total_area_sqm: unit.total_area_sqm.toString(),
        balcony_area_sqm: unit.balcony_area_sqm.toString(),
        ceiling_height_m: unit.ceiling_height_m.toString(),
        cold_rent: unit.cold_rent.toString(),
        warm_rent: unit.warm_rent.toString(),
        deposit: unit.deposit.toString(),
        available_from: unit.available_from.toString(),
        status: unit.status,
        published: unit.published,
        title: unit.title,
        description: unit.description,
      })

      this.initForm.patchValue({
        unit_number: unit.unit_number.toString(),
        floor: unit.floor.toString(),
        rooms: unit.rooms.toString(),
        bedrooms: unit.bedrooms.toString(),
        bathrooms: unit.bathrooms.toString(),
        living_area_sqm: unit.living_area_sqm.toString(),
        total_area_sqm: unit.total_area_sqm.toString(),
        balcony_area_sqm: unit.balcony_area_sqm.toString(),
        ceiling_height_m: unit.ceiling_height_m.toString(),
        cold_rent: unit.cold_rent.toString(),
        warm_rent: unit.warm_rent.toString(),
        deposit: unit.deposit.toString(),
        available_from: unit.available_from.toString(),
        status: unit.status,
        published: unit.published,
        title: unit.title,
        description: unit.description,
      })

      this.hasChanges.set(false)
    })
  }

  ngOnInit() {
    const unit = history.state.unit as Unit

    if (unit === null || unit === undefined) {
      this.router.navigate(['content-editor/overview'])
    }

    if (unit) {
      this.unit.set(unit)
    }

    this.unitForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.recomputeHasChanges())

    this.buildingService.list().subscribe({
      next: (result: BuildingList) => {
        if (result.data) {
          this.buildingList.set(result.data)
        }
      },
      error: (err) => {
        this.snackbarService.errorSnackBar(JSON.stringify(err))
      },
    })
  }

  setEditMode() {
    this.isReadOnly.set(!this.isReadOnly())
  }

  private recomputeHasChanges() {
    const f = this.unitForm.getRawValue()

    const i = this.initForm.getRawValue()

    const changes =
      i.available_from !== f.available_from ||
      i.balcony_area_sqm !== f.balcony_area_sqm ||
      i.bathrooms !== f.bathrooms ||
      i.bedrooms !== f.bedrooms ||
      i.ceiling_height_m !== f.ceiling_height_m ||
      i.cold_rent !== f.cold_rent ||
      i.deposit !== f.deposit ||
      i.description !== f.description ||
      i.floor !== f.floor ||
      i.living_area_sqm !== f.living_area_sqm ||
      i.published !== f.published ||
      i.rooms !== f.rooms ||
      i.status !== f.status ||
      i.title !== f.title ||
      i.total_area_sqm != f.total_area_sqm ||
      i.warm_rent !== f.warm_rent ||
      i.unit_number != f.unit_number

    this.hasChanges.set(changes)
  }

  updateUnit() {
    if (this.unitForm.invalid) return

    var unit = this.transformData()

    if (unit.id === undefined || unit.building_id === undefined) {
      this.snackbarService.errorSnackBar("ID is missing, please try again.", 200)
      return
    }

    this.unitService.update(unit.id, unit).subscribe({
      next: () => {
        this.snackbarService.successSnackBar(`Updated ${unit.title} successfully.`)
      },
      error: (err: Error) => {
        this.snackbarService.errorSnackBar(`Error: ${JSON.stringify(err.message)}`)
      },
      complete: () => {
        this.cancel()
        this.backToOverview()
      }
    })
  }

  private transformData(): Unit {
    const formData = this.unitForm.getRawValue()
    var unit = {
      id: this.unit()?.id,
      building_id: '',
      ...formData,
      floor: Number(formData.floor),
      rooms: Number(formData.rooms),
      bedrooms: Number(formData.bedrooms),
      bathrooms: Number(formData.bathrooms),
      living_area_sqm: Number(formData.living_area_sqm),
      total_area_sqm: Number(formData.total_area_sqm),
      balcony_area_sqm: Number(formData.balcony_area_sqm),
      ceiling_height_m: Number(formData.ceiling_height_m),
      cold_rent: Number(formData.cold_rent),
      warm_rent: Number(formData.warm_rent),
      deposit: Number(formData.deposit),
    } as unknown as Unit

    return unit
  }

  cancel() {
    this.unitForm.reset()
    this.initForm.reset()
  }

  backToOverview() {
    this.router.navigate(['content-editor/overview'])
  }
}
