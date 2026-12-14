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

})
