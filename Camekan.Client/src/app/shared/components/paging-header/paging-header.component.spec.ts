import { TestBed } from '@angular/core/testing';
import { PagingHeaderComponent } from './paging-header.component';
import { provideTranslateService } from '@ngx-translate/core';

async function render(pageNumber: number, pageSize: number, totalCount: number) {
  TestBed.configureTestingModule({
    providers: [provideTranslateService()]
  });

const fixture = TestBed.createComponent(PagingHeaderComponent);
fixture.componentRef.setInput('pageNumber', pageNumber);
fixture.componentRef.setInput('pageSize', pageSize);
fixture.componentRef.setInput('totalCount', totalCount);

await fixture.whenStable(); // ekranın çizilmesini bekler bu yüzden method async
return (fixture.nativeElement.textContent as string).replace(/\s+/g, ' ').trim();

}

describe('shows the item range and total on the first page', () => {

   it('should render',async ()=>{

   const response = await render(1, 6, 23);

   expect(response).toContain('1- 6 / 23');
  });

  it('should show the correct item range and total on page 4', async ()=>{
    const response = await render(4,6,23);
    expect(response).toContain('19- 23 / 23');
  });

  it('shows 0 / 0 when there are no items', async() => {
    const response = await render(6, 6, 0);
    expect(response).toContain('0 / 0');
  });

});
