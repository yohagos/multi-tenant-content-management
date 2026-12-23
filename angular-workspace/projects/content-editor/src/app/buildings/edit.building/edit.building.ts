import { Component, ChangeDetectionStrategy, signal, OnInit, inject, effect, DestroyRef } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton, MatButtonModule } from '@angular/material/button';
import { MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardModule } from '@angular/material/card';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { MatTabGroup, MatTab } from "@angular/material/tabs";
import { Router } from '@angular/router';
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { Building, BuildingService, BuildingStatus } from 'shared-data-access';
import { SnackbarService } from 'shared-ui';

@Component({
  selector: 'app-edit-building',
  imports: [
    MatCard,
    MatCardActions,
    MatCardContent,
    MatCardHeader,
    MatButton,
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
  private readonly buildingService = inject(BuildingService)
  private readonly snackbarService = inject(SnackbarService)
  private router = inject(Router)
  private _fb = inject(FormBuilder)
  private destroyRef = inject(DestroyRef)

  readonly buildingStatus = signal<BuildingStatus[]>(['draft', 'published', 'archived']);

  readonly isReadOnly = signal<boolean>(true)

  readonly hasChanges = signal<boolean>(false)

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

  private initialFirstForm = this._fb.group({
    name: ['', Validators.required],
    year_built: ['', Validators.required],
    total_floors: ['', Validators.required],
    total_units: ['', Validators.required],
    description: [''],
    status: this._fb.control<BuildingStatus | null>(null, Validators.required),
    published: [false, Validators.required],
  })
  private initialSecondForm = this._fb.group({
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

      this.initialFirstForm.patchValue({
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

      this.initialSecondForm.patchValue({
        street: building.street,
        house_number: building.house_number,
        postal_code: building.postal_code,
        city: building.city,
        country: building.country,
        latitude: building.latitude?.toString() ?? '',
        longitude: building.longitude?.toString() ?? '',
      })

      this.hasChanges.set(false)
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

    this.firstForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.recomputeHasChanges())

    this.secondForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.recomputeHasChanges())
  }

  setEditMode() {
    this.isReadOnly.set(!this.isReadOnly())
  }

  private recomputeHasChanges() {
    const f1 = this.firstForm.getRawValue()
    const f2 = this.secondForm.getRawValue()

    const i1 = this.initialFirstForm.getRawValue()
    const i2 = this.initialSecondForm.getRawValue()

    const firstChanges = i1.name !== f1.name ||
            i1.description !== f1.description ||
            i1.status !== f1.status ||
            i1.total_floors !== f1.total_floors ||
            i1.total_units !== f1.total_units ||
            i1.year_built !== f1.year_built ||
            i1.published !== f1.published

    const secondChanges = i2.city !== f2.city ||
            i2.country !== f2.country ||
            i2.house_number !== f2.house_number ||
            i2.latitude !== f2.latitude ||
            i2.longitude !== f2.longitude ||
            i2.postal_code !== f2.postal_code ||
            i2.street !==  f2.street

    this.hasChanges.set(firstChanges || secondChanges)
  }

  updateBuilding() {
    if (this.firstForm.invalid || this.secondForm.invalid) return

    var building = this.transformData()

    if (building.id === undefined) {
      this.snackbarService.errorSnackBar('Building ID is missing')
      return
    }

    this.buildingService.update(building.id, building).subscribe({
      next: () => {
        this.snackbarService.successSnackBar(`Updated '${building.name}' successfully `)
      },
      error: (err: Error) => {
        this.snackbarService.errorSnackBar(`Error: ${err}`)
      },
      complete: () => {
        this.router.navigate(['content-editor/overview'])
      },
    })
  }

  private transformData(): Building {
    var building = {
      id: this.building()?.id,
      ...this.firstForm.getRawValue(),
      ...this.secondForm.getRawValue(),
      year_built: Number(this.firstForm.getRawValue().year_built),
      total_floors: Number(this.firstForm.getRawValue().total_floors),
      total_units: Number(this.firstForm.getRawValue().year_built),
      latitude: this.secondForm.getRawValue().latitude
        ? Number(this.secondForm.getRawValue().latitude)
        : null,
      longitude: this.secondForm.getRawValue().longitude
        ? Number(this.secondForm.getRawValue().longitude)
        : null,
    } as unknown as Building

    building.slug = building.name + '-' + building.city + '-' + building.street

    return building
  }

  cancel() {
    this.firstForm.reset()
    this.initialFirstForm.reset()
    this.secondForm.reset()
    this.initialSecondForm.reset()
  }

  backToOverview() {
    this.router.navigate(['content-editor/overview'])
  }

}
