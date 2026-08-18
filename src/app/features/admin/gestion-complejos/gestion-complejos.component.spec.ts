import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GestionComplejosComponent } from './gestion-complejos.component';

describe('GestionComplejosComponent', () => {
  let component: GestionComplejosComponent;
  let fixture: ComponentFixture<GestionComplejosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GestionComplejosComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(GestionComplejosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
