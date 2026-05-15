sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"skill/matrix/associates/test/integration/pages/AssociatesList",
	"skill/matrix/associates/test/integration/pages/AssociatesObjectPage"
], function (JourneyRunner, AssociatesList, AssociatesObjectPage) {
    'use strict';

    var runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('skill/matrix/associates') + '/test/flpSandbox.html#skillmatrixassociates-tile',
        pages: {
			onTheAssociatesList: AssociatesList,
			onTheAssociatesObjectPage: AssociatesObjectPage
        },
        async: true
    });

    return runner;
});

