import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetalleComplejoComponent } from './detalle-complejo.component';

describe('DetalleComplejoComponent', () => {
  let component: DetalleComplejoComponent;
  let fixture: ComponentFixture<DetalleComplejoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetalleComplejoComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DetalleComplejoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
