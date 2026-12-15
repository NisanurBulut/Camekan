import { PagerComponent } from './pager.component';
describe('PagerComponent', () => {

  it('emits the correct page number when page changes', () => {

    const component = new PagerComponent();

    const listener = vi.fn();

    component.pageChanged.subscribe(listener);

    // çalıştır
    component.onPageChanged({
      page: 3,
      itemsPerPage: 6
    });

    expect(listener).toHaveBeenCalledWith(3);
  });


});


/** onPageChanged() event sayfa değiştiğinde sonuç döndürmez sadece haber verir. haberin doğru gittiğini anlamak için onu dinlememiz gerekir
 *
 * -> vi.fn() kimi hangi değerle çağırdıgını aklında tutuyor
*/
