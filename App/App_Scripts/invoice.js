let inID = 0;
$(document).ready(function(e) {
    let query = getParams(document.location.search);
    inID = query.id;
    intyp = query.type;

    $(document).on("dblclick", "#tblParcels tbody tr", function (event) { OnContentsRowDoubleClicked(event, this); });
    $(document).on("dblclick", "#tblClientPages tbody tr", function (event) { OnPagesRowDoubleClicked(event, this); });

    //checkSession();    

    onGetInvoice()

    $("#btnNewNote").on("click", function (e) { e.preventDefault(); onClickAddNote(); });
    $("#btnRecordPayment").on("click", function (e) { e.preventDefault(); onRecordPayment(); });

    $("#btnPrintWaybill").on("click", function (e) { e.preventDefault();printResult('prntInv'); });
});

    function onClickAddNote() {
        addNote("txtComments",InvoiceNote,inID);
    }

    let arrAccount = new Array();
    function onGetInvoice() {
        let data = {
            "process": "getInvoices",
            parcelID : inID,
            inType : intyp,
            updateID : appUserID
        };
        console.log(data);
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: onSuccessGetInvoice,
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessGetInvoice(data) {

        var table = $('#tblInvoice');
        var newRow = $('<tr>');
        
        $("#divReg").hide();
        console.log(data);
        let item = data[0];
        let invItems = data["arParcels"]
        if(item){
            $("#lblInvoiceNumber").html(padNumber(inID));
            $("#lblCmpName").html(item.Name);
            if(item.RegNo || item.VatNo)
                $("#divReg").show();
            $("#lblRegNo").html(item.RegNo);
            
            $("#lblVatNo").html(item.VatNo);
            $("#lblAddress").html(item.Address );
            $("#lblEmail").html(item.ContactNumber + ' | ' +item.Email);
            $("#lblServiceType").html(item.ServiceType);
            $("#lblDateCreated").html(item.strDateInvoiced);
            $("#lblDateDue").html(item.strDateDue);
            $("#lblNote").html(item.Notes);
            $("#lblBankDetails").html(item.bank)
            if(intyp != 1){
                for (var i = 0; i < invItems.length; i++) {
                        
                        $("#tblInvPreview").append(
                            '<tr><td class="no">0'+parseInt(i+ 1)+'</td> '+
                            
                            '<td>'+
                            '  <h3>'+invItems[i].Type+' - '+invItems[i].Content+'</h3>'+
                            '  <span id="lblContent">'+invItems[i].Description+'</span>'+
                        '</td>'+
                        ' <td class="unit">R'+invItems[i].Price+'</td>'+
                        '<td class="qty">'+invItems[i].Quantity+'</td> '+
                            '<td class="total">R'+invItems[i].Price+'</td></tr>'
                        );
                        totalPrice += parseFloat(invItems[i].Price) ;
                }
            
                $("#lblSubTotal").html('R'+totalPrice);
                $("#lblGrandTotal").html('R'+addSpaceForThousands(addDecimals(totalPrice)));
            }else{
                let splitPrice = parseFloat(item.DeliveryPrice / invItems.length).toFixed(2);
                for (var i = 0; i < invItems.length; i++) {
                        
                    $("#tblInvPreview").append(
                        '<tr><td class="no">0'+parseInt(i+ 1)+'</td> '+
                        
                        '<td>'+
                        '  <h3>'+invItems[i].TypeDesc+' - '+invItems[i].ContentDesc+'</h3>'+
                        '  <span id="lblContent">'+invItems[i].ContentDesc+'</span>'+
                    '</td>'+
                    ' <td class="unit">R'+splitPrice+'</td>'+
                    '<td class="qty">1</td> '+
                        '<td class="total">R'+splitPrice+'</td></tr>'
                    );
            }
        
            $("#lblSubTotal").html('R'+item.DeliveryPrice);
            $("#lblGrandTotal").html('R'+addSpaceForThousands(addDecimals(item.DeliveryPrice)));
            }

            
        }
        // viewNotes(inID,InvoiceNote,"divParcelNotes");
    }


    let totalPrice = 0;
    function invoiceItmes()
    {
        
        var arrParcel = new Array();

        

        for (var i = 0; i < arrType.length; i++) {
            //$('#tblInvPreview').
                console.log(arrType[i].text);
                var selectedType = arrType[i].options[arrType[i].selectedIndex];
                var selectedContent = arrContent[i].options[arrContent[i].selectedIndex];
                var selectedType = selectedType.textContent;
                var selectedContent = selectedContent.textContent;
                
                $("#tblInvPreview").append(
                    '<tr><td class="no">0'+parseInt(i+ 1)+'</td> '+
                    
                    '<td>'+
                    '  <h3>'+selectedType+' - '+selectedContent+'</h3>'+
                    '  <span id="lblContent">'+arrDesc[i].value+'</span>'+
                '</td>'+
                ' <td class="unit">R'+arrPrice[i].value+'</td>'+
                '<td class="qty">1</td> '+
                    '<td class="total">R'+arrPrice[i].value+'</td></tr>'
                );
                totalPrice += parseFloat(arrPrice[i].value) ;
        }

        $("#lblSubTotal").html('R'+totalPrice);
        $("#lblGrandTotal").html('R'+addDecimals(totalPrice));

    }

    function onRecordPayment()
    {


        let o = {
            "process": "recordPayment",
            InvoiceID : inID,
            updateID: appUserID
        };


        console.log(o);

        $.ajax({
            type: "POST",
            url: "app_data/service.php",
            data: $.param(o),
            dataType: "json",
            success: function (data1) {
                let data = data1[0];
                console.log(data);
                if(data.flag){
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );
                    $('#mdlPayment').modal('toggle'); 
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error: OnError
        });
    }

