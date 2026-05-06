import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Observable } from 'rxjs/internal/Observable';
import { Base64 } from '@digitalpersona/core';

import {
  FingerprintReader,
  SampleFormat,
} from '@digitalpersona/devices';

import { Subject } from 'rxjs';

export type DeviceStatus =
  | 'initializing'
  | 'unavailable'
  | 'connected'
  | 'disconnected'
  | 'error';

@Injectable({
  providedIn: 'root',
})
export class FingerPrintService {
  samples: any[] = [];
  huella: any;
  reader: FingerprintReader = new FingerprintReader();
  sampleObservable = new Subject<any>();
  samplesObservable = new Subject<any>();
  private statusSubject = new BehaviorSubject<DeviceStatus>('initializing');
  readonly deviceStatus$ = this.statusSubject.asObservable();

  constructor() {
    this.reader.on('DeviceConnected', () => this.statusSubject.next('connected'));
    this.reader.on('DeviceDisconnected', () => this.statusSubject.next('disconnected'));
    this.reader.on('ErrorOccurred', () => this.statusSubject.next('error'));

    this.reader
      .enumerateDevices()
      .then((list) => {
        this.statusSubject.next(list.length > 0 ? 'connected' : 'disconnected');
      })
      .catch(() => this.statusSubject.next('unavailable'));

    setTimeout(() => {
      if (this.statusSubject.value === 'initializing') {
        this.statusSubject.next('unavailable');
      }
    }, 5000);
  }

  private onAcquisitionStarted = (event: any) => { };
  private onSampleAcquired = (event: any) => {
    this.sampleObservable.next(Base64.fromBase64Url(event.samples[0]));
    return (this.huella = Base64.fromBase64Url(event.samples[0]));
  };

  private onSampleAcquiredMultiple = (event: any) => {
    this.samples.push(Base64.fromBase64Url(event.samples[0]));
    if (this.samples.length === 3) {
      this.samplesObservable.next(this.samples);
      this.samples = [];
      this.destroyReader();
    }
  }

  private async initReaderObservable(cantidad: number = 1) {
    cantidad === 1 ? this.reader.on('SamplesAcquired', this.onSampleAcquired)
      : this.reader.on('SamplesAcquired', this.onSampleAcquiredMultiple);
    this.reader.on('AcquisitionStarted', this.onAcquisitionStarted);
    await this.reader.startAcquisition(SampleFormat.PngImage).catch((error) => {
      this.sampleObservable.error(error);
      this.samplesObservable.error(error);
    });
  }

  private async destroyReader() {
    await this.reader.stopAcquisition();
    this.reader.off('SamplesAcquired', this.onSampleAcquired);
    this.reader.off('SamplesAcquired', this.onSampleAcquiredMultiple);
    this.reader.off('AcquisitionStarted', this.onAcquisitionStarted);
  }

  leerHuella(cantidad = 1) {
    this.initReaderObservable(cantidad);
    return this.sampleObservable.asObservable();
  }

  leerHuellas() {
    this.initReaderObservable(3);

    return this.samplesObservable.asObservable();
  }

  capturarPase(): Observable<string> {
    return new Observable<string>((subscriber) => {
      const cleanup = () => {
        this.reader.off('SamplesAcquired', onSampleAcquired);
        this.reader.off('ErrorOccurred', onErrorOccurred);
      };

      const onSampleAcquired = (event: any) => {
        subscriber.next(Base64.fromBase64Url(event.samples[0]));
        subscriber.complete();
        cleanup();
      };

      const onErrorOccurred = (event: any) => {
        subscriber.error(event);
        cleanup();
      };

      this.reader.on('SamplesAcquired', onSampleAcquired);
      this.reader.on('ErrorOccurred', onErrorOccurred);
      this.reader.startAcquisition(SampleFormat.PngImage).catch((error) => {
        subscriber.error(error);
        cleanup();
      });

      return () => {
        this.reader.stopAcquisition();
        cleanup();
      };
    });
  }

  leerHuellaDestroy() {
    this.destroyReader();
  }


}
