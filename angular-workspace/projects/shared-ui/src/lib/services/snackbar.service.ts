import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from "@angular/material/snack-bar";

@Injectable({
  providedIn: 'root',
})
export class SnackbarService {
  private readonly _snackbar = inject(MatSnackBar)

  successSnackBar(message: string, duration?: number) {
    this._snackbar.open(message, 'Done.', {
      duration: duration || 100,
    })
  }

  errorSnackBar(message: string, duration?: number) {
    this._snackbar.open(message, 'Err', {
      duration: duration || 100,
    })
  }
}
