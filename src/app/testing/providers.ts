import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

/** Everything the components inject, with HTTP faked. Used by the specs only. */
export const testProviders = [provideRouter([]), provideHttpClient(), provideHttpClientTesting()];
